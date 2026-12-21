local _, HUD = ...
local _, class = UnitClass("player")
if class ~= "ROGUE" then return end

local W, H = 464, 144
local palette = {
    idle = {0.68, 0.76, 0.83}, ready = {0.39, 1.00, 0.65}, active = {0.36, 0.83, 1.00},
    soon = {1.00, 0.76, 0.25}, urgent = {1.00, 0.34, 0.28},
}
local root = CreateFrame("Frame", "RogueFocusPanel", UIParent)
root:SetSize(W, H)
root:SetFrameStrata("MEDIUM")
root:SetMovable(true)
root:SetClampedToScreen(true)
root:EnableMouse(false)
root:Hide()
local db, preview, unlocked
local function box(x, y, w, h, r, g, b, a, layer)
    local tex = root:CreateTexture(nil, layer or "ARTWORK")
    tex:SetPoint("TOPLEFT", root, "TOPLEFT", x, -y)
    tex:SetSize(w, h)
    tex:SetColorTexture(r, g, b, a or 1)
    return tex
end
local function label(x, y, w, size, align)
    local f = root:CreateFontString(nil, "OVERLAY", "GameFontNormal")
    f:SetFont(STANDARD_TEXT_FONT, size, "OUTLINE")
    f:SetTextColor(1, 1, 1)
    f:SetPoint("TOPLEFT", root, "TOPLEFT", x, -y)
    f:SetSize(w, size + 5)
    f:SetJustifyH(align or "CENTER")
    return f
end
box(0, 0, W, H, 0.025, 0.032, 0.043, 0.89, "BACKGROUND")
local mode = label(0, -22, W, 14)
local function bar(x)
    box(x, 7, 222, 30, 0.10, 0.12, 0.15, 1, "BORDER")
    return { fill = box(x, 7, 222, 30, 1, 1, 1), text = label(x, 9, 222, 20) }
end
local energy, health = bar(7), bar(235)
local threshold = box(7, 7, 2, 30, 1, 0.96, 0.78, 0.9, "OVERLAY")
local points = {}
for i = 1, 5 do
    points[i] = box(7 + (i - 1) * 91, 42, 86, 11, 0.2, 0.2, 0.2)
end
local pointCount = label(0, 39, W, 12)
local tiles = {}
local names = { shank = "Shank", slice = "Slice and Dice", flurry = "Blade Flurry", light = "Elune’s Light" }
for i, key in ipairs({"shank", "slice", "flurry", "light"}) do
    local x = 7 + (i - 1) * 113
    local tile = {
        back = box(x, 59, 111, 78, 0.1, 0.1, 0.1, 1, "BORDER"),
        stripe = box(x, 59, 111, 3, 1, 1, 1),
        icon = root:CreateTexture(nil, "ARTWORK"),
        title = label(x, 64, 111, 13),
        timer = label(x + 31, 84, 79, 21),
        note = label(x, 114, 111, 13),
    }
    tile.icon:SetSize(26, 26)
    tile.icon:SetPoint("TOPLEFT", root, "TOPLEFT", x + 6, -84)
    tile.icon:SetTexCoord(0.08, 0.92, 0.08, 0.92)
    tile.title:SetText(names[key])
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

local function render(s, now)
    local e, cap = s.energy, s.cap
    local hp, total = s.hp, s.maxHP
    local hasEnergy = e and cap and cap > 0
    local hasHP = hp and total and total > 0
    local high = hasEnergy and e > cap - db.gain
    paintBar(energy, e, cap, 0.87, high and 0.35 or 0.64, 0.07,
        hasEnergy and ("Energy  " .. e .. " / " .. cap) or "Energy  —")
    if hasEnergy and cap > db.gain then
        threshold:ClearAllPoints()
        threshold:SetPoint("TOPLEFT", root, "TOPLEFT", 7 + 222 * (cap - db.gain) / cap, -7)
        threshold:Show()
    else threshold:Hide() end
    paintBar(health, hp, total, 0.08, 0.50, 0.32,
        hasHP and string.format("HP  %d   %d%%", hp, math.ceil(100 * hp / total)) or "Target HP  —")
    for i, pip in ipairs(points) do
        if i <= (s.points or 0) then pip:SetColorTexture(1, 0.32, 0.16)
        else pip:SetColorTexture(0.17, 0.19, 0.22) end
    end
    pointCount:SetText(s.points and (s.points .. " CP") or "—")
    for key, tile in pairs(tiles) do
        local text, note, kind = HUD.cue(key, s, db.gain)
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
        tile.timer:SetText(text)
        tile.note:SetText(note)
    end
end

local function anchor()
    root:ClearAllPoints()
    root:SetScale(db.scale)
    root:SetPoint("CENTER", UIParent, "CENTER", db.x, db.y)
end
local function update()
    local now = GetTime()
    local s = preview and HUD.sample(now) or HUD.read(now)
    if preview or unlocked or db.always or s.combat or s.enemy then
        mode:SetText((preview and "PREVIEW   " or "") .. (unlocked and "DRAG TO MOVE  ·  /rhud lock" or ""))
        root:Show()
        render(s, now)
    else root:Hide() end
end
root:RegisterForDrag("LeftButton")
root:SetScript("OnDragStart", function(self)
    if unlocked then self:StartMoving() end
end)
local function stop(self)
    self:StopMovingOrSizing()
    local x, y = self:GetCenter()
    local px, py = UIParent:GetCenter()
    if x and px then
        local ratio = UIParent:GetEffectiveScale() / self:GetEffectiveScale()
        db.x, db.y = x - px * ratio, y - py * ratio
        anchor()
    end
end
root:SetScript("OnDragStop", stop)
local function say(text) print("|cff74eab0Rogue Focus|r  " .. text) end
local events = CreateFrame("Frame")
events:RegisterEvent("PLAYER_LOGIN")
events:SetScript("OnEvent", function(_, event, unit)
    if event == "PLAYER_LOGIN" then
        if type(RogueFocusDB) ~= "table" then RogueFocusDB = {} end
        db = RogueFocusDB
        for key, value in pairs({x = 0, y = -155, scale = 1, pulse = true, always = false, gain = 35}) do
            if type(db[key]) ~= type(value) then db[key] = value end
        end
        anchor()
        for key, tile in pairs(tiles) do tile.icon:SetTexture(HUD.texture(HUD.spells[key]) or 134400) end
        events:RegisterUnitEvent("UNIT_AURA", "player")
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
        say("/rhud test to preview  ·  /rhud unlock to move  ·  /rhud for help")
    end
    if event == "PLAYER_LOGIN" or event == "PLAYER_ENTERING_WORLD" or event == "UNIT_AURA" then
        HUD.refreshAuras()
    end
    if event == "PLAYER_REGEN_DISABLED" or (event == "PLAYER_TARGET_CHANGED" and UnitCanAttack("player", "target")) then
        preview = false
        if unlocked then
            stop(root)
            unlocked = false
            root:EnableMouse(false)
        end
    end
    update()
end)

SLASH_ROGUEFOCUS1 = "/rhud"
SlashCmdList.ROGUEFOCUS = function(input)
    if not db then return end
    local cmd, arg = input:lower():match("^%s*(%S*)%s*(.-)%s*$")
    if (cmd == "test" or cmd == "unlock") and InCombatLockdown() then
        say("Preview and movement are available out of combat.")
        return
    end
    if cmd == "test" then preview = not preview
    elseif cmd == "unlock" then unlocked = true
    elseif cmd == "lock" or cmd == "reset" then
        if unlocked then stop(root) end
        unlocked, preview = false, false
        if cmd == "reset" then db.x, db.y, db.scale = 0, -155, 1 end
    elseif cmd == "scale" and tonumber(arg) then
        db.scale = math.max(0.6, math.min(2, tonumber(arg)))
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
        say("/rhud test, unlock, lock, scale 1.2, reset, always, pulse, gain 35")
        return
    end
    root:EnableMouse(unlocked or false)
    anchor()
    update()
end
