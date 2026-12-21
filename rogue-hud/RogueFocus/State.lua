local _, HUD = ...

-- Spell IDs observed in Forever. Venom's buff ID differs from its talent ID.
HUD.spells = { shank = 1329549, slice = 6774, flurry = 13877, light = 1259799, venom = 1310703 }
local spells = HUD.spells
local shankRankOne, sliceRankOne = 1329283, 5171
local function isShank(id) return id == spells.shank or id == shankRankOne end
local function isSlice(id) return id == spells.slice or id == sliceRankOne end
local function readable(v)
    if issecretvalue and issecretvalue(v) then return nil end
    return v
end

-- Optional game APIs can raise when their data is protected. Treat denial
-- as an unavailable reading so the rest of the HUD can still update.
local function optionalRead(get, ...)
    local ok, first, second, third = pcall(get, ...)
    if ok then return first, second, third end
end

local function targetPoints()
    local points = GetComboPoints and readable(GetComboPoints("player", "target"))
    if points ~= nil then return points end
    return readable(UnitPower("player", 4))
end

-- Points can already be spent (or refunded by Ruthlessness) on cast success.
local sent, lastPoints, pointsAt, slice, sliceInstance
local eventAuras = {}
local longBuffs = {}
local buffKeys = { [spells.flurry] = "flurry", [spells.light] = "light" }
function HUD.sent(id, guid, now)
    id = readable(id)
    if not isSlice(id) then return end
    sent = { guid = readable(guid), time = now, points = targetPoints(), old = HUD.ends.slice }
end

function HUD.clearSlice()
    sent, lastPoints, pointsAt, slice, sliceInstance = nil, nil, nil, nil, nil
    HUD.ends.slice = nil
    HUD.auraObjects.slice = nil
    for instance, entry in pairs(eventAuras) do
        if entry.key == "slice" then eventAuras[instance] = nil end
    end
end

local function clearBuff(key)
    longBuffs[key] = nil
    HUD.ends[key] = nil
    for instance, entry in pairs(eventAuras) do
        if entry.key == key then eventAuras[instance] = nil end
    end
end

function HUD.playerDied()
    HUD.clearSlice()
    clearBuff("flurry")
    clearBuff("light")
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

local shankSlots, lastShankID = {}, nil
function HUD.refreshActions()
    shankSlots = {}
    if not GetActionInfo then return end
    for slot = 1, 180 do
        local kind, id = optionalRead(GetActionInfo, slot)
        id = readable(id)
        if readable(kind) == "spell" and isShank(id) then
            shankSlots[#shankSlots + 1] = { slot = slot, id = id }
        end
    end
end

local function decodeCooldown(start, duration, enabled, now)
    start, duration, enabled = readable(start), readable(duration), readable(enabled)
    if type(start) ~= "number" or type(duration) ~= "number" or enabled == false or enabled == 0 then return end
    -- The global cooldown alone does not mean the ability has been spent.
    if duration <= 1.6 then return 0, duration > 0 end
    return math.max(0, start + duration - now)
end

local function spellCooldown(id, now)
    local start, duration, enabled
    if C_Spell and C_Spell.GetSpellCooldown then
        local info = readable(optionalRead(C_Spell.GetSpellCooldown, id))
        if info then
            start, duration = readable(info.startTime), readable(info.duration)
            enabled = readable(info.isEnabled)
        end
    end
    if (not start or not duration) and GetSpellCooldown then
        start, duration, enabled = optionalRead(GetSpellCooldown, id)
    end
    return decodeCooldown(start, duration, enabled, now)
end

local function reportedCooldown(id, now)
    if id ~= spells.shank then return spellCooldown(id, now) end
    local remaining, gcd = spellCooldown(lastShankID or (shankSlots[1] and shankSlots[1].id) or id, now)
    if remaining and remaining > 0 then return remaining, gcd end
    -- The action button can expose Shank's cooldown even when the spell lookup gives zero or no value.
    for _, action in ipairs(shankSlots) do
        local start, duration, enabled
        if C_ActionBar and C_ActionBar.GetActionCooldown then
            start, duration, enabled = optionalRead(C_ActionBar.GetActionCooldown, action.slot)
            local info = readable(start)
            if type(info) == "table" then start, duration, enabled = info.startTime, info.duration, info.isEnabled end
        end
        if readable(start) == nil and GetActionCooldown then
            start, duration, enabled = optionalRead(GetActionCooldown, action.slot)
        end
        local left, global = decodeCooldown(start, duration, enabled, now)
        if left and left > 0 then return left end
        if left == 0 and (remaining == nil or global) then remaining, gcd = left, global end
    end
    return remaining, gcd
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
local lastCast = {}
function HUD.cast(id, now, gain, guid)
    id = readable(id)
    if isShank(id) then lastShankID, id = id, spells.shank end
    if not id then return end
    if not isSlice(id) and not durations[id] and id ~= spells.shank then return end
    if lastCast[id] and math.abs(now - lastCast[id]) < 0.25 then return end
    lastCast[id] = now
    if isSlice(id) then
        startSlice(guid, now)
        return
    end
    local duration = durations[id]
    if id == spells.shank then duration = shankDuration(gain) end
    if duration then running[id] = { expires = now + duration, cast = now } end
    local key = buffKeys[id]
    if key and not (HUD.ends[key] and HUD.ends[key] > now) then
        longBuffs[key] = { expires = now + 15 }
    end
end

local function cooldown(id, now)
    local remaining, gcd = reportedCooldown(id, now)
    local last = running[id]
    if remaining and remaining > 0 then
        running[id] = { expires = now + remaining }
        return remaining
    end
    if last and now < last.expires then
        -- An empty or zero reading can appear even after a confirmed cooldown.
        return last.expires - now, remaining == 0 and not gcd or last.cast ~= nil
    end
    if id == spells.shank and not remaining and last and last.cast then
        return 0, true
    end
    running[id] = nil
    return remaining
end

local tracked = { [spells.slice] = "slice", [sliceRankOne] = "slice", [spells.venom] = "venom",
    [spells.flurry] = "flurry", [spells.light] = "light" }
local nextScan = 0
HUD.ends = {}
HUD.auraObjects = {}
function HUD.refreshAuras(now, changes)
    now = now or GetTime()
    changes = readable(changes)
    local removed = changes and readable(changes.removedAuraInstanceIDs)
    local removedIDs = {}
    if removed then
        for _, instance in ipairs(removed) do
            instance = readable(instance)
            if instance then
                removedIDs[instance] = true
                eventAuras[instance] = nil
                if slice and slice.instance == instance then slice = nil end
                for key, buff in pairs(longBuffs) do
                    if buff.instance == instance then longBuffs[key] = nil end
                end
            end
        end
    end
    if changes and readable(changes.isFullUpdate) then eventAuras = {} end
    local ends = {}
    local objects = {}
    sliceInstance = nil
    local function remember(key, expires, instance, native)
        expires = readable(expires)
        instance = readable(instance)
        if instance and removedIDs[instance] then return end
        if key and expires and expires > now and expires > (ends[key] or 0) then
            ends[key] = expires
            if key == "slice" then sliceInstance = instance end
            if key == "flurry" or key == "light" then
                longBuffs[key] = { expires = expires, instance = instance }
            end
        elseif key == "slice" and not expires and native and instance and C_UnitAuras and C_UnitAuras.GetAuraDuration then
            -- The native cooldown widget can display a duration which Lua cannot read.
            objects.slice = readable(optionalRead(C_UnitAuras.GetAuraDuration, "player", instance))
        end
    end
    local function rememberAura(aura, key)
        aura = readable(aura)
        if not aura then return end
        key = key or tracked[readable(aura.spellId)]
        if not key and readable(aura.name) == "Slice and Dice" then key = "slice" end
        remember(key, aura.expirationTime, aura.auraInstanceID, true)
    end
    local function saveAura(aura, previousKey)
        aura = readable(aura)
        if not aura then return end
        local key = tracked[readable(aura.spellId)] or previousKey
        if not key and readable(aura.name) == "Slice and Dice" then key = "slice" end
        local id = readable(aura.auraInstanceID)
        if key and id then eventAuras[id] = { key = key, aura = aura } end
    end
    local added = changes and readable(changes.addedAuras)
    if added then for _, aura in ipairs(added) do saveAura(aura) end end
    local changed = changes and readable(changes.updatedAuraInstanceIDs)
    if changed and C_UnitAuras and C_UnitAuras.GetAuraDataByAuraInstanceID then
        for _, instance in ipairs(changed) do
            instance = readable(instance)
            if instance then
                local old = eventAuras[instance]
                saveAura(optionalRead(C_UnitAuras.GetAuraDataByAuraInstanceID, "player", instance), old and old.key)
            end
        end
    end
    local direct = C_UnitAuras and C_UnitAuras.GetPlayerAuraBySpellID
    local indexed = C_UnitAuras and C_UnitAuras.GetAuraDataByIndex
    if direct then
        for id in pairs(tracked) do
            rememberAura(optionalRead(direct, id), tracked[id])
        end
    end
    -- Clients with protected auras use targeted lookups and UNIT_AURA
    -- updates. Do not enumerate their aura list, even when out of combat.
    if not issecretvalue and (indexed or UnitBuff) then
        for i = 1, 80 do
            if indexed then
                local aura = optionalRead(indexed, "player", i, "HELPFUL")
                if not aura then break end
                rememberAura(aura)
            else
                local name, _, _, _, _, expires, _, _, _, spell = UnitBuff("player", i)
                if not readable(name) then break end
                remember(tracked[readable(spell)] or (name == "Slice and Dice" and "slice"), expires)
            end
        end
    end
    for instance, entry in pairs(eventAuras) do
        local expires = readable(entry.aura.expirationTime)
        if expires and expires <= now then eventAuras[instance] = nil
        elseif not ends[entry.key] then rememberAura(entry.aura, entry.key) end
    end
    if ends.slice and (not slice or ends.slice ~= slice.previous) then
        slice = { expires = ends.slice, instance = sliceInstance }
    end
    HUD.ends = ends
    HUD.auraObjects = objects
    nextScan = now + 0.25
end

-- Use combat log notifications only on clients that expose this event to addons.
function HUD.combatLog(now, gain)
    local ok, _, event, _, source, _, _, _, dest, _, _, _, id = pcall(CombatLogGetCurrentEventInfo)
    if not ok then return end
    event, source, dest, id = readable(event), readable(source), readable(dest), readable(id)
    local player = readable(UnitGUID("player"))
    if not player or source ~= player then return end
    if event == "SPELL_CAST_SUCCESS" and (isShank(id) or isSlice(id) or buffKeys[id]) then
        HUD.cast(id, now, gain)
        return true
    elseif event == "SPELL_AURA_REMOVED" and dest == player then
        if isSlice(id) then HUD.clearSlice() return true end
        local key = buffKeys[id]
        if key then clearBuff(key) return true end
    end
end

local lastVenom
function HUD.read(now, gain)
    if now >= nextScan then HUD.refreshAuras(now) end
    local target = readable(UnitExists("target"))
    local alive = target and not readable(UnitIsDeadOrGhost("target"))
    local enemy = alive and readable(UnitCanAttack("player", "target"))
    local protected = {}
    local function resource(key, value, limit)
        if issecretvalue and (issecretvalue(value) or issecretvalue(limit)) then
            protected[key] = { value, limit }
        end
        return readable(value), readable(limit)
    end
    local playerHP, playerMaxHP = resource("playerHP", UnitHealth("player"), UnitHealthMax("player"))
    local energy, cap = resource("energy", UnitPower("player", 3), UnitPowerMax("player", 3))
    local state = {
        playerHP = playerHP, playerMaxHP = playerMaxHP, energy = energy, cap = cap, protected = protected,
        enemy = enemy, combat = readable(UnitAffectingCombat("player")),
    }
    -- Venom is a separate six-second buff. Its application also anchors
    -- Shank if the client did not deliver a readable spellcast event.
    local venom = HUD.ends.venom
    if venom and venom > now and venom ~= lastVenom then
        lastVenom = venom
        local last = running[spells.shank]
        if not last or last.expires <= now + 0.2 then
            HUD.cast(lastShankID or (shankSlots[1] and shankSlots[1].id) or spells.shank, venom - 6, gain or 35)
        end
    end
    state.shank, state.shankEstimated = cooldown(spells.shank, now)
    if not state.shank and C_Spell and C_Spell.GetSpellCooldownDuration then
        local id = lastShankID or (shankSlots[1] and shankSlots[1].id) or spells.shank
        state.shankNative = readable(optionalRead(C_Spell.GetSpellCooldownDuration, id, true))
    end
    state.flurry, state.flurryEstimated = cooldown(spells.flurry, now)
    state.light, state.lightEstimated = cooldown(spells.light, now)
    if target then
        state.hp, state.maxHP = resource("hp", UnitHealth("target"), UnitHealthMax("target"))
        if alive then
            state.powerType = readable(UnitPowerType("target"))
            if state.powerType then
                state.power, state.maxPower = resource("power", UnitPower("target", state.powerType), UnitPowerMax("target", state.powerType))
            elseif state.powerType == nil then
                state.power, state.maxPower = resource("power", UnitPower("target"), UnitPowerMax("target"))
            end
        end
        if enemy then
            state.points = targetPoints()
            if state.points and state.points > 0 then lastPoints, pointsAt = state.points, now end
        end
    end
    for key, expires in pairs(HUD.ends) do
        if expires > now then state[key .. "Left"] = expires - now end
    end
    for key, buff in pairs(longBuffs) do
        if now >= buff.expires then
            longBuffs[key] = nil
        elseif not state[key .. "Left"] then
            state[key .. "Left"] = buff.expires - now
            state[key .. "BuffEstimated"] = true
        end
    end
    if slice and now >= slice.expires then slice = nil end
    if not state.sliceLeft or (slice and HUD.ends.slice == slice.previous) then
        state.sliceNative = HUD.auraObjects.slice
        if slice then state.sliceLeft, state.sliceEstimated = slice.expires - now, true end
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
        return (state[key .. "BuffEstimated"] and "~" or "") .. HUD.timer(active), "CD " .. timer, active <= 3 and "soon" or "active"
    end
    if not cd then return "—", note ~= "" and note or "Unavailable", "idle" end
    if cd == 0 then return timer, note, "ready" end
    return timer, note ~= "" and note or "Cooldown", cd <= (key == "shank" and 2 or 5) and "soon" or "idle"
end
