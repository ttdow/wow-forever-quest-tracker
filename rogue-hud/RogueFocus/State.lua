local _, HUD = ...

-- Spell IDs observed in Forever. Venom's buff ID differs from its talent ID.
HUD.spells = { shank = 1329549, slice = 6774, flurry = 13877, light = 1259799, venom = 1310703 }
local spells = HUD.spells
local function readable(v)
    if issecretvalue and issecretvalue(v) then return nil end
    return v
end

local function targetPoints()
    if GetComboPoints then return readable(GetComboPoints("player", "target")) end
    return readable(UnitPower("player", 4))
end

-- Points can already be spent (or refunded by Ruthlessness) on cast success.
local sent, lastPoints, pointsAt, slice, sliceInstance
function HUD.sent(id, guid, now)
    id = readable(id)
    if id ~= spells.slice and id ~= 5171 then return end
    sent = { guid = readable(guid), time = now, points = targetPoints(), old = HUD.ends.slice }
end

function HUD.clearSlice()
    sent, lastPoints, pointsAt, slice = nil, nil, nil, nil
    HUD.ends.slice = nil
end

local function startSlice(guid, now)
    guid = readable(guid)
    local request = sent
    sent = nil
    if request and (now - request.time > 2 or (guid and request.guid and guid ~= request.guid)) then
        request = nil
    end
    local points = request and request.points
    if not points or points < 1 then
        points = pointsAt and now - pointsAt < 0.4 and lastPoints or 1
    end
    -- This character has 3/3 Improved Slice and Dice. Use the one-point
    -- minimum when neither pre-spend sample is available.
    slice = { expires = now + (6 + 3 * math.min(points, 5)) * 1.45,
        previous = request and request.old }
    lastPoints, pointsAt = nil, nil
end

function HUD.texture(id)
    if C_Spell and C_Spell.GetSpellTexture then return C_Spell.GetSpellTexture(id) end
    if GetSpellTexture then return GetSpellTexture(id) end
end

local function reportedCooldown(id, now)
    local start, duration, enabled
    if C_Spell and C_Spell.GetSpellCooldown then
        local info = readable(C_Spell.GetSpellCooldown(id))
        if info then
            start, duration = readable(info.startTime), readable(info.duration)
            enabled = readable(info.isEnabled)
        end
    end
    if (not start or not duration) and GetSpellCooldown then
        start, duration, enabled = GetSpellCooldown(id)
        start, duration, enabled = readable(start), readable(duration), readable(enabled)
    end
    if not start or not duration or enabled == false or enabled == 0 then return nil end
    -- The global cooldown alone does not mean the ability has been spent.
    if duration <= 1.6 then return 0, duration > 0 end
    return math.max(0, start + duration - now)
end

-- Cast success can precede the client's cooldown update. Never start a timer
-- from an attempted cast, damage event, or the shared global cooldown.
local running = {}
local durations = { [spells.flurry] = 120, [spells.light] = 180 }
local function shankDuration(gain)
    -- Shank II gains 3 more Energy and loses 0.4s per Flash of Steel rank.
    local ranks = math.max(0, math.min(5, math.floor((gain - 20) / 3)))
    return 10 - 0.4 * ranks
end
function HUD.cast(id, now, gain, guid)
    id = readable(id)
    if id == spells.slice or id == 5171 then
        startSlice(guid, now)
        return
    end
    local duration = durations[id]
    if id == spells.shank then duration = shankDuration(gain) end
    if duration then running[id] = { expires = now + duration, cast = now } end
end

local function cooldown(id, now)
    local remaining, gcd = reportedCooldown(id, now)
    local last = running[id]
    if remaining and remaining > 0 then
        running[id] = { expires = now + remaining }
        return remaining
    end
    if last and now < last.expires then
        -- Between pulls Shank may return zero even after a confirmed cooldown.
        if id == spells.shank and remaining == 0 and not gcd then
            return last.expires - now, true
        end
        if not remaining or gcd or (last.cast and now - last.cast < 0.5) then
            return last.expires - now, last.cast ~= nil
        end
    end
    if id == spells.shank and not remaining and last and last.cast then
        return 0, true
    end
    running[id] = nil
    return remaining
end

local tracked = { [spells.slice] = "slice", [5171] = "slice", [spells.venom] = "venom",
    [spells.flurry] = "flurry", [spells.light] = "light" }
local nextScan = 0
HUD.ends = {}
function HUD.refreshAuras(now, changes)
    now = now or GetTime()
    changes = readable(changes)
    local removed = changes and readable(changes.removedAuraInstanceIDs)
    if slice and slice.instance and removed then
        for _, instance in ipairs(removed) do
            if readable(instance) == slice.instance then slice = nil break end
        end
    end
    local ends = {}
    sliceInstance = nil
    local function remember(id, expires, instance)
        local key = tracked[readable(id)]
        expires = readable(expires)
        if key and expires and expires > now and expires > (ends[key] or 0) then
            ends[key] = expires
            if key == "slice" then sliceInstance = readable(instance) end
        end
    end
    local direct = C_UnitAuras and C_UnitAuras.GetPlayerAuraBySpellID
    local indexed = C_UnitAuras and C_UnitAuras.GetAuraDataByIndex
    if direct then
        for id in pairs(tracked) do
            local aura = readable(direct(id))
            if aura then remember(id, aura.expirationTime, aura.auraInstanceID) end
        end
    end
    -- Some clients expose a buff in the player list before lookup by spell ID works.
    if indexed or UnitBuff then
        for i = 1, 80 do
            if indexed then
                local aura = readable(indexed("player", i, "HELPFUL"))
                if not aura then break end
                remember(aura.spellId, aura.expirationTime, aura.auraInstanceID)
            else
                local name, _, _, _, _, expires, _, _, _, spell = UnitBuff("player", i)
                if not readable(name) then break end
                remember(spell, expires)
            end
        end
    end
    HUD.ends = ends
    nextScan = now + 0.25
end

local lastVenom
function HUD.read(now, gain)
    if now >= nextScan then HUD.refreshAuras(now) end
    local target = readable(UnitExists("target"))
    local alive = target and not readable(UnitIsDeadOrGhost("target"))
    local enemy = alive and readable(UnitCanAttack("player", "target"))
    local state = {
        playerHP = readable(UnitHealth("player")), playerMaxHP = readable(UnitHealthMax("player")),
        energy = readable(UnitPower("player", 3)), cap = readable(UnitPowerMax("player", 3)),
        enemy = enemy, combat = readable(UnitAffectingCombat("player")),
    }
    -- Venom is a separate six-second buff. Its application also anchors
    -- Shank if the client did not deliver a readable spellcast event.
    local venom = HUD.ends.venom
    if venom and venom > now and venom ~= lastVenom then
        lastVenom = venom
        local last = running[spells.shank]
        if not last or last.expires <= now + 0.2 then
            HUD.cast(spells.shank, venom - 6, gain or 35)
        end
    end
    state.shank, state.shankEstimated = cooldown(spells.shank, now)
    state.flurry, state.flurryEstimated = cooldown(spells.flurry, now)
    state.light, state.lightEstimated = cooldown(spells.light, now)
    if target then
        state.hp, state.maxHP = readable(UnitHealth("target")), readable(UnitHealthMax("target"))
        local powerType = alive and readable(UnitPowerType("target"))
        if powerType then
            state.powerType = powerType
            state.power = readable(UnitPower("target", powerType))
            state.maxPower = readable(UnitPowerMax("target", powerType))
        end
        if enemy then
            state.points = targetPoints()
            if state.points and state.points > 0 then lastPoints, pointsAt = state.points, now end
        end
    end
    for key, expires in pairs(HUD.ends) do
        if expires > now then state[key .. "Left"] = expires - now end
    end
    if slice then
        if state.sliceLeft and HUD.ends.slice ~= slice.previous then
            -- Retain the last confirmed expiry across intermittent empty reads.
            slice.expires, slice.instance = HUD.ends.slice, sliceInstance
        elseif now >= slice.expires then
            slice = nil
        else
            state.sliceLeft, state.sliceEstimated = slice.expires - now, true
        end
    end
    return state
end

function HUD.sample(now)
    -- Cycle through the common target resources and alert states.
    local t = now % 16
    local resource = math.floor(t / 4) % 3
    local maxPower = resource == 0 and 4200 or 100
    return {
        combat = true, enemy = true, energy = math.floor(98 - (t % 8) * 6), cap = 110,
        playerHP = math.floor(4950 + 950 * math.cos(t * math.pi / 8)), playerMaxHP = 5900,
        powerType = ({0, 3, 1})[resource + 1], maxPower = maxPower,
        power = math.floor(maxPower * (0.55 + 0.35 * math.sin(t))),
        hp = math.floor(86400 - t * 3800), maxHP = 95000, points = math.floor(t / 2) % 5 + 1,
        shank = math.max(0, 6 - t % 8), venomLeft = t % 8 < 4 and 4 - t % 8 or nil,
        sliceLeft = t < 13 and 13 - t or nil,
        flurry = 110 - t, flurryLeft = t < 5 and 5 - t or nil, light = math.max(0, 9 - t),
    }
end

function HUD.timer(seconds)
    if not seconds then return "—" end
    if seconds <= 0 then return "Ready" end
    if seconds < 31 then
        local tenths = math.max(1, math.ceil(seconds * 10 - 0.000001))
        return string.format("%.1fs", tenths / 10)
    end
    local n = math.ceil(seconds)
    if n < 60 then return n .. "s" end
    return string.format("%d:%02d", math.floor(n / 60), n % 60)
end

-- First line is the action cue. The lower line keeps the other timer visible.
function HUD.cue(key, state, gain)
    local cd, active = state[key], state[key .. "Left"]
    if key == "slice" then
        local timer = (state.sliceEstimated and "~" or "") .. HUD.timer(active)
        if active and active > 3 then return timer, "Active", "active" end
        local enough = (state.points or 0) > 0 and (state.energy or 0) >= 25
        local hint = enough and "Refresh" or ((state.points or 0) == 0 and "Build 1 CP" or "Pool 25")
        if not active then
            if state.combat and state.enemy then return "Down", enough and "Apply" or hint, "urgent" end
            return "—", "Inactive", "idle"
        end
        return timer, hint, active <= 1 and "urgent" or "soon"
    end
    local note = ""
    local timer = (state[key .. "Estimated"] and "~" or "") .. HUD.timer(cd)
    if key == "shank" then
        if state.venomLeft then note = "Venom " .. HUD.timer(state.venomLeft) end
        if cd and cd <= 2 and state.energy and state.cap then
            if state.energy > state.cap - gain then
                return timer, "Spend first", "soon"
            elseif state.energy < 5 then
                return timer, "Need 5", "idle"
            end
        end
    elseif active then
        return HUD.timer(active), "CD " .. timer, active <= 3 and "soon" or "active"
    end
    if not cd then return "—", note ~= "" and note or "Unavailable", "idle" end
    if cd == 0 then return timer, note, "ready" end
    return timer, note ~= "" and note or "Cooldown", cd <= (key == "shank" and 2 or 5) and "soon" or "idle"
end
