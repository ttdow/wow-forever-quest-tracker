local _, HUD = ...

-- Spell IDs observed in Forever. Venom's buff ID differs from its talent ID.
HUD.spells = { shank = 1329549, slice = 6774, flurry = 13877, light = 1259799, venom = 1310703 }
local spells = HUD.spells
local function readable(v)
    if issecretvalue and issecretvalue(v) then return nil end
    return v
end

function HUD.texture(id)
    if C_Spell and C_Spell.GetSpellTexture then return C_Spell.GetSpellTexture(id) end
    if GetSpellTexture then return GetSpellTexture(id) end
end

local function cooldown(id, now)
    local start, duration, enabled
    if C_Spell and C_Spell.GetSpellCooldown then
        local info = readable(C_Spell.GetSpellCooldown(id))
        if not info then return nil end
        start, duration = readable(info.startTime), readable(info.duration)
        enabled = readable(info.isEnabled)
    elseif GetSpellCooldown then
        start, duration, enabled = GetSpellCooldown(id)
        start, duration, enabled = readable(start), readable(duration), readable(enabled)
    end
    if not start or not duration or enabled == false or enabled == 0 then return nil end
    -- The global cooldown alone does not mean the ability has been spent.
    if duration <= 1.6 then return 0 end
    return math.max(0, start + duration - now)
end

local function buffEnd(id)
    if C_UnitAuras and C_UnitAuras.GetPlayerAuraBySpellID then
        local aura = readable(C_UnitAuras.GetPlayerAuraBySpellID(id))
        if aura then return readable(aura.expirationTime) end
        return nil
    end
    for i = 1, 40 do
        if C_UnitAuras and C_UnitAuras.GetAuraDataByIndex then
            local aura = readable(C_UnitAuras.GetAuraDataByIndex("player", i, "HELPFUL"))
            if not aura then break end
            if readable(aura.spellId) == id then return readable(aura.expirationTime) end
        elseif UnitBuff then
            local name, _, _, _, _, expires, _, _, _, spell = UnitBuff("player", i)
            if not readable(name) then break end
            if readable(spell) == id then return readable(expires) end
        else break end
    end
end

function HUD.refreshAuras()
    HUD.ends = {
        slice = buffEnd(spells.slice) or buffEnd(5171),
        venom = buffEnd(spells.venom),
        flurry = buffEnd(spells.flurry),
        light = buffEnd(spells.light),
    }
end

local function targetPoints()
    if GetComboPoints then return readable(GetComboPoints("player", "target")) end
    return readable(UnitPower("player", 4))
end

function HUD.read(now)
    local target = readable(UnitExists("target"))
    local alive = target and not readable(UnitIsDeadOrGhost("target"))
    local enemy = alive and readable(UnitCanAttack("player", "target"))
    local state = {
        playerHP = readable(UnitHealth("player")), playerMaxHP = readable(UnitHealthMax("player")),
        energy = readable(UnitPower("player", 3)), cap = readable(UnitPowerMax("player", 3)),
        enemy = enemy, combat = readable(UnitAffectingCombat("player")),
        shank = cooldown(spells.shank, now), flurry = cooldown(spells.flurry, now),
        light = cooldown(spells.light, now),
    }
    if target then
        state.hp, state.maxHP = readable(UnitHealth("target")), readable(UnitHealthMax("target"))
        local powerType = alive and readable(UnitPowerType("target"))
        if powerType then
            state.powerType = powerType
            state.power = readable(UnitPower("target", powerType))
            state.maxPower = readable(UnitPowerMax("target", powerType))
        end
        if enemy then state.points = targetPoints() end
    end
    for key, expires in pairs(HUD.ends) do
        if expires > now then state[key .. "Left"] = expires - now end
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
    if seconds < 10 then return string.format("%.1fs", math.ceil(seconds * 10) / 10) end
    local n = math.ceil(seconds)
    if n < 60 then return n .. "s" end
    return string.format("%d:%02d", math.floor(n / 60), n % 60)
end

-- First line is the action cue. The lower line keeps the other timer visible.
function HUD.cue(key, state, gain)
    local cd, active = state[key], state[key .. "Left"]
    if key == "slice" then
        if active and active > 3 then return HUD.timer(active), "Active", "active" end
        local enough = (state.points or 0) > 0 and (state.energy or 0) >= 25
        local hint = enough and "Refresh" or ((state.points or 0) == 0 and "Build 1 CP" or "Pool 25")
        if not active then
            if state.combat and state.enemy then return "Down", enough and "Apply" or hint, "urgent" end
            return "—", "Inactive", "idle"
        end
        return HUD.timer(active), hint, active <= 1 and "urgent" or "soon"
    end
    local note = ""
    if key == "shank" then
        if state.venomLeft then note = "Venom " .. HUD.timer(state.venomLeft) end
        if cd and cd <= 2 and state.energy and state.cap then
            if state.energy > state.cap - gain then
                return HUD.timer(cd), "Spend first", "soon"
            elseif state.energy < 5 then
                return HUD.timer(cd), "Need 5", "idle"
            end
        end
    elseif active then
        return HUD.timer(active), "CD " .. HUD.timer(cd), active <= 3 and "soon" or "active"
    end
    if not cd then return "—", "Unavailable", "idle" end
    if cd == 0 then return "Ready", note, "ready" end
    return HUD.timer(cd), note ~= "" and note or "Cooldown", cd <= (key == "shank" and 2 or 5) and "soon" or "idle"
end
