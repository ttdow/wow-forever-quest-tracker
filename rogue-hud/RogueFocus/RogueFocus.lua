local _, HUD = ...
local _, class = UnitClass("player")
if class ~= "ROGUE" then return end
if not HUD.createCrescents then
    print("Rogue Focus needs its new crescent files. Exit WoW fully and relaunch it to finish the update.")
    return
end

local W, H, ARC_H = 464, 144, 436
local palette = {
    idle = {0.68, 0.76, 0.83}, ready = {0.39, 1.00, 0.65}, active = {0.36, 0.83, 1.00},
    soon = {1.00, 0.76, 0.25}, urgent = {1.00, 0.34, 0.28},
}
local root = CreateFrame("Frame", "RogueFocusPanel", UIParent)
root:SetSize(W, H)
root:SetFrameStrata("MEDIUM")
root:Hide()
local db, preview, unlocked, options
local crescents = HUD.createCrescents(root)
local function row(height)
    local frame = CreateFrame("Frame", nil, root)
    frame:SetSize(W, height)
    return frame
end
local bars, combo, panel = row(39), row(18), row(87)
local groups = { hud = root, player = crescents.player, target = crescents.target,
    bars = bars, combo = combo, timers = panel }
local function box(x, y, w, h, r, g, b, a, layer, owner)
    local tex = (owner or panel):CreateTexture(nil, layer or "ARTWORK")
    tex:SetPoint("TOPLEFT", owner or panel, "TOPLEFT", x, -y)
    tex:SetSize(w, h)
    tex:SetColorTexture(r, g, b, a or 1)
    return tex
end
local function label(x, y, w, size, owner)
    local f = (owner or panel):CreateFontString(nil, "OVERLAY", "GameFontNormal")
    f:SetFont(STANDARD_TEXT_FONT, size, "OUTLINE")
    f:SetTextColor(1, 1, 1)
    f:SetPoint("TOPLEFT", owner or panel, "TOPLEFT", x, -y)
    f:SetSize(w, size + 5)
    f:SetJustifyH("CENTER")
    return f
end
local backgrounds = {}
for _, frame in ipairs({bars, combo, panel}) do
    backgrounds[#backgrounds+1] = box(0, 0, W, frame:GetHeight(), 0.025, 0.032, 0.043, 0.89, "BACKGROUND", frame)
end
local mode = label(0, -22, W, 14, root)
local function bar(x)
    backgrounds[#backgrounds+1] = box(x, 7, 222, 30, 0.10, 0.12, 0.15, 1, "BORDER", bars)
    return { fill = box(x, 7, 222, 30, 1, 1, 1, 1, "ARTWORK", bars), text = label(x, 9, 222, 20, bars) }
end
local energy, health = bar(7), bar(235)
local threshold = box(7, 7, 2, 30, 1, 0.96, 0.78, 0.9, "OVERLAY", bars)
local points = {}
for i = 1, 5 do
    points[i] = box(7 + (i - 1) * 91, 3, 86, 11, 0.2, 0.2, 0.2, 1, "ARTWORK", combo)
end
local pointCount = label(0, 0, W, 12, combo)
local tiles = {}
local names = { shank = "Shank", slice = "Slice and Dice", flurry = "Blade Flurry", light = "Elune’s Light" }
for i, key in ipairs({"shank", "slice", "flurry", "light"}) do
    local x = 7 + (i - 1) * 113
    local tile = {
        back = box(x, 2, 111, 78, 0.1, 0.1, 0.1, 1, "BORDER"),
        stripe = box(x, 2, 111, 3, 1, 1, 1),
        icon = panel:CreateTexture(nil, "ARTWORK"),
        title = label(x, 7, 111, 13),
        timer = label(x + 31, 27, 79, 21),
        note = label(x, 57, 111, 13),
    }
    tile.icon:SetSize(26, 26)
    tile.icon:SetPoint("TOPLEFT", panel, "TOPLEFT", x + 6, -27)
    backgrounds[#backgrounds+1] = tile.back
    tile.icon:SetTexCoord(0.08, 0.92, 0.08, 0.92)
    tile.title:SetText(names[key])
    if key == "shank" or key == "slice" then
        local native = CreateFrame("Cooldown", nil, panel)
        if native.SetCooldownFromDurationObject then
            native:SetAllPoints(tile.timer)
            native:SetDrawSwipe(false)
            native:SetDrawEdge(false)
            native:SetHideCountdownNumbers(false)
            native:Hide()
            tile.native = native
        end
    end
    tiles[key] = tile
end

local function paintBar(b, value, max, r, g, blue, text)
    if value and max and value > 0 and max > 0 then
        b.fill:SetWidth(math.max(1, 222 * math.min(value / max, 1)))
        b.fill:SetColorTexture(r, g, blue)
        b.fill:Show()
    else
        b.fill:Hide()
    end
    b.text:SetText(text)
end

local function renderBars(s)
    local e, cap = s.energy, s.cap
    local hp, total = s.hp, s.maxHP
    local hasEnergy = e and cap and cap > 0
    local hasHP = hp and total and total > 0
    local high = hasEnergy and e > cap - db.gain
    paintBar(energy, e, cap, 0.87, high and 0.35 or 0.64, 0.07,
        hasEnergy and ("Energy  " .. e .. " / " .. cap) or "Energy  —")
    if hasEnergy and cap > db.gain then
        threshold:ClearAllPoints()
        threshold:SetPoint("TOPLEFT", bars, "TOPLEFT", 7 + 222 * (cap - db.gain) / cap, -7)
        threshold:Show()
    else threshold:Hide() end
    paintBar(health, hp, total, 0.08, 0.50, 0.32,
        hasHP and string.format("HP  %d   %d%%", hp, math.ceil(100 * hp / total)) or "Target HP  —")
end

local function render(s, now)
    if db.arcs then crescents:render(s, db) else renderBars(s) end
    for i, pip in ipairs(points) do
        if i <= (s.points or 0) then pip:SetColorTexture(1, 0.32, 0.16)
        else pip:SetColorTexture(0.17, 0.19, 0.22) end
    end
    pointCount:SetText(s.points and (s.points .. " CP") or "—")
    for key, tile in pairs(tiles) do
        local text, note, kind = HUD.cue(key, s, db.gain)
        local native = tile.native and s[key .. "Native"]
        -- An unreadable native duration cannot drive Lua's threshold alerts.
        if native then text, note, kind = "", key == "slice" and "Buff timer" or "Cooldown", "idle" end
        local r, g, b = unpack(palette[kind])
        local glow = 0.12
        if kind == "ready" then glow = 0.19 end
        if kind == "soon" or kind == "urgent" then
            glow = 0.30
            if db.pulse and (s.combat or s.enemy) then
                glow = glow + 0.16 * math.sin(now * (kind == "urgent" and 9 or 6))
            end
        end
        tile.back:SetColorTexture(0.03 + r * glow, 0.04 + g * glow, 0.05 + b * glow)
        tile.stripe:SetColorTexture(r, g, b)
        tile.timer:SetTextColor(r, g, b)
        if native then
            tile.native:SetCooldownFromDurationObject(native)
            tile.native:Show()
        else
            if tile.native then tile.native:Hide() end
        end
        tile.timer:SetText(text)
        tile.note:SetText(note)
    end
end

-- Keep the original position and scale keys so existing characters retain both layouts.
local arcKeys = {x = "arcX", y = "arcY", scale = "arcScale"}
local function field(part, key)
    if part == "hud" then
        if arcKeys[key] then return db, db.arcs and arcKeys[key] or key end
        if key == "gap" then return db, key end
    end
    return (db.arcs and db.arcParts or db.panelParts)[part], key
end
local function get(part, key)
    local data, name = field(part, key)
    return data[name]
end
local function set(part, key, value)
    local data, name = field(part, key)
    data[name] = value
end
local function resetPart(part)
    set(part, "opacity", 100)
    set(part, "x", 0)
    set(part, "y", part == "hud" and (db.arcs and -57 or -155) or 0)
    if part == "hud" then
        set(part, "scale", 1)
        set(part, "background", 100)
        if db.arcs then db.gap = 14 end
    end
end
-- Offsets are measured from each part's original centre in scaled HUD units.
local function origin(part)
    if part == "player" then return -80 - db.gap, 57 end
    if part == "target" then return 80 + db.gap, 57 end
    if part == "bars" then return 0, (H - 39) / 2 end
    local bottom = -(db.arcs and ARC_H or H) / 2
    if part == "combo" then return 0, bottom + 87 + 9 end
    if part == "timers" then return 0, bottom + 87 / 2 end
    return 0, 0
end
local function bounds(part, key)
    local frame = groups[part]
    local ratio = UIParent:GetEffectiveScale() / root:GetEffectiveScale()
    local x, y = origin(part)
    if part ~= "hud" then
        x, y = x + get("hud", "x"), y + get("hud", "y")
    end
    local room, offset
    if key == "x" then
        room, offset = (UIParent:GetWidth() * ratio - frame:GetWidth()) / 2, x
    else
        room, offset = (UIParent:GetHeight() * ratio - frame:GetHeight()) / 2, y
    end
    room = math.max(1, room)
    return math.ceil(-room - offset), math.floor(room - offset)
end
local function place(part)
    local frame = groups[part]
    local x, y = origin(part)
    frame:ClearAllPoints()
    frame:SetPoint("CENTER", root, "CENTER", x + get(part, "x"), y + get(part, "y"))
    frame:SetAlpha(get(part, "opacity") / 100)
end
local function anchor()
    root:ClearAllPoints()
    root:SetAlpha(get("hud", "opacity") / 100)
    root:SetSize(W, db.arcs and ARC_H or H)
    root:SetScale(get("hud", "scale"))
    root:SetPoint("CENTER", UIParent, "CENTER", get("hud", "x"), get("hud", "y"))
    place("timers")
    place("combo")
    for _, back in ipairs(backgrounds) do back:SetAlpha(get("hud", "background") / 100) end
    if db.arcs then
        bars:Hide()
        place("player")
        place("target")
        crescents:Show()
    else
        crescents:Hide()
        place("bars")
        bars:Show()
    end
end
local function update()
    local now = GetTime()
    local s = preview and HUD.sample(now) or HUD.read(now, db.gain)
    if preview or unlocked or db.always or s.combat or s.enemy then
        mode:SetText((preview and "PREVIEW   " or "") .. (unlocked and "DRAG TO MOVE  ·  /rhud lock" or ""))
        root:Show()
        render(s, now)
    else root:Hide() end
end
local function apply()
    anchor()
    update()
    if options then options.refresh() end
end
local dragging
local function stop()
    if not dragging then return end
    dragging = false
    local frame = groups[unlocked]
    frame:StopMovingOrSizing()
    local x, y = frame:GetCenter()
    if x and y then
        local parent = frame == root and UIParent or root
        local px, py = parent:GetCenter()
        local ratio = parent:GetEffectiveScale() / frame:GetEffectiveScale()
        local ox, oy = origin(unlocked)
        set(unlocked, "x", x - px * ratio - ox)
        set(unlocked, "y", y - py * ratio - oy)
    end
    if frame.SetUserPlaced then frame:SetUserPlaced(false) end
    apply()
end
local function unlock(part)
    stop()
    unlocked = part
    for key, frame in pairs(groups) do frame:EnableMouse(key == part) end
end
for _, frame in pairs(groups) do
    frame:SetMovable(true)
    frame:SetClampedToScreen(true)
    frame:RegisterForDrag("LeftButton")
    frame:SetScript("OnDragStart", function(self)
        if groups[unlocked] ~= self or InCombatLockdown() then return end
        dragging = true
        self:StartMoving()
    end)
    frame:SetScript("OnDragStop", stop)
    frame:EnableMouse(false)
end
local function say(text) print("|cff74eab0Rogue Focus|r  " .. text) end
local function change(part, key, value)
    if key == "reset" then
        resetPart(part)
    else
        set(part, key, value)
    end
    apply()
end
local function edit(part)
    unlock(part)
    preview = part ~= nil
    update()
end
local function initParts(parts)
    if type(parts) ~= "table" then parts = {} end
    for key in pairs(groups) do
        if type(parts[key]) ~= "table" then parts[key] = {} end
        local part = parts[key]
        part.opacity = math.max(0, math.min(100, tonumber(part.opacity) or 100))
        if key == "hud" then
            part.background = math.max(0, math.min(100, tonumber(part.background) or 100))
        else
            part.x, part.y = tonumber(part.x) or 0, tonumber(part.y) or 0
        end
    end
    return parts
end
local events = CreateFrame("Frame")
events:RegisterEvent("PLAYER_LOGIN")
events:SetScript("OnEvent", function(_, event, unit, arg2, arg3, arg4)
    if event == "PLAYER_LOGIN" then
        if type(RogueFocusDB) ~= "table" then RogueFocusDB = {} end
        db = RogueFocusDB
        for key, value in pairs({x = 0, y = -155, scale = 1,
            arcs = true, arcX = 0, arcY = -57, arcScale = 1, gap = 14, pulse = true, always = false, gain = 35}) do
            if type(db[key]) ~= type(value) then db[key] = value end
        end
        db.arcParts, db.panelParts = initParts(db.arcParts), initParts(db.panelParts)
        anchor()
        for key, tile in pairs(tiles) do tile.icon:SetTexture(HUD.texture(HUD.spells[key]) or 134400) end
        events:RegisterUnitEvent("UNIT_AURA", "player")
        events:RegisterUnitEvent("UNIT_SPELLCAST_SENT", "player")
        events:RegisterUnitEvent("UNIT_SPELLCAST_SUCCEEDED", "player")
        events:RegisterEvent("ACTIONBAR_SLOT_CHANGED")
        if CombatLogGetCurrentEventInfo and UnitGUID then
            pcall(events.RegisterEvent, events, "COMBAT_LOG_EVENT_UNFILTERED")
        end
        events:RegisterEvent("PLAYER_DEAD")
        events:RegisterEvent("PLAYER_ENTERING_WORLD")
        events:RegisterEvent("PLAYER_TARGET_CHANGED")
        events:RegisterEvent("PLAYER_REGEN_DISABLED")
        events:RegisterEvent("PLAYER_REGEN_ENABLED")
        local elapsed = 0
        events:SetScript("OnUpdate", function(_, dt)
            elapsed = elapsed + dt
            if elapsed < 0.08 then return end
            elapsed = 0
            update()
        end)
        if HUD.createOptions then
            options = HUD.createOptions(db, get, change, edit, bounds, SlashCmdList.ROGUEFOCUS)
            say("/rhud to edit the layout  ·  /rhud help for commands")
        else
            say("Restart WoW to load the new options window.")
        end
    end
    if event == "UNIT_SPELLCAST_SENT" then
        -- SENT includes a target name before the cast GUID and spell ID.
        if unit == "player" then HUD.sent(arg4, arg3, GetTime()) end
        return
    elseif event == "UNIT_SPELLCAST_SUCCEEDED" then
        if unit ~= "player" then return end
        HUD.cast(arg3, GetTime(), db.gain, arg2)
    elseif event == "COMBAT_LOG_EVENT_UNFILTERED" then
        if not HUD.combatLog(GetTime(), db.gain) then return end
    elseif event == "PLAYER_DEAD" then
        HUD.playerDied()
    end
    if event == "PLAYER_LOGIN" or event == "PLAYER_ENTERING_WORLD" or event == "ACTIONBAR_SLOT_CHANGED" then
        HUD.refreshActions()
    end
    if event == "PLAYER_LOGIN" or event == "PLAYER_ENTERING_WORLD" or event == "UNIT_AURA" then
        HUD.refreshAuras(GetTime(), event == "UNIT_AURA" and arg2 or nil)
    end
    if event == "PLAYER_REGEN_DISABLED" or (event == "PLAYER_TARGET_CHANGED" and UnitCanAttack("player", "target")) then
        if options then options.close() end
        if unlocked then unlock(nil) end
        preview = false
    end
    update()
end)

SLASH_ROGUEFOCUS1 = "/rhud"
SlashCmdList.ROGUEFOCUS = function(input)
    if not db then return end
    local cmd, arg = input:lower():match("^%s*(%S*)%s*(.-)%s*$")
    local open = cmd == "" or cmd == "options"
    if (open or cmd == "test" or cmd == "unlock") and InCombatLockdown() then
        say("The editor, preview and movement are available out of combat.")
        return
    end
    if open then
        if options then options.toggle() else say("Restart WoW to load the new options window.") end
        return
    end
    if cmd == "timers" then
        local now = GetTime()
        HUD.refreshAuras(now)
        local state = HUD.read(now, db.gain)
        local version = C_AddOns and C_AddOns.GetAddOnMetadata and C_AddOns.GetAddOnMetadata("RogueFocus", "Version")
        local heading = preview and "Live timers (HUD is in preview)" or "Live timers"
        say(heading .. (version and (" · v" .. version) or ""))
        for _, key in ipairs({"shank", "slice", "flurry", "light"}) do
            local active = key == "shank" and "venom" or key
            local effect = key == "shank" and "Venom " or "Buff "
            if (key == "slice" and state.sliceEstimated) or state[key .. "BuffEstimated"] then effect = effect .. "~" end
            local native = state[key .. "Native"] and "client display"
            local cd = key == "slice" and "" or ("  CD " .. (native or ((state[key .. "Estimated"] and "~" or "") .. HUD.timer(state[key]))))
            say(names[key] .. cd .. "  " .. effect .. (key == "slice" and native or HUD.timer(state[active .. "Left"])))
        end
        return
    elseif cmd == "test" then preview = not preview
    elseif cmd == "arcs" or cmd == "panel" then
        if unlocked then unlock("hud") end
        db.arcs = cmd == "arcs"
        if options then options.selectHUD() end
    elseif cmd == "gap" and tonumber(arg) then
        db.gap = math.max(0, math.min(64, tonumber(arg)))
    elseif cmd == "opacity" and tonumber(arg) then
        set("hud", "opacity", math.max(0, math.min(100, tonumber(arg))))
    elseif cmd == "unlock" then
        if options then options.selectHUD() end
        unlock("hud")
    elseif cmd == "lock" or cmd == "reset" then
        if cmd == "lock" and options then options.close() end
        if not options or not options.isOpen() then unlock(nil) preview = false end
        if cmd == "reset" then
            for part in pairs(groups) do resetPart(part) end
        end
    elseif cmd == "scale" and tonumber(arg) then
        db[db.arcs and "arcScale" or "scale"] = math.max(0.6, math.min(2, tonumber(arg)))
    elseif cmd == "gain" and tonumber(arg) then
        db.gain = math.max(0, math.min(100, math.floor(tonumber(arg))))
        say("Net Shank gain set to " .. db.gain .. " Energy.")
    elseif cmd == "always" then
        db.always = not db.always
        say(db.always and "Always visible." or "Visible in combat or with an enemy targeted.")
    elseif cmd == "pulse" then
        db.pulse = not db.pulse
        say(db.pulse and "Pulsing alerts on." or "Steady alerts.")
    else
        say("/rhud options, arcs, panel, gap 14, test, timers, unlock, lock, scale 1.2, opacity 80, reset, always, pulse, gain 35")
        return
    end
    apply()
end
