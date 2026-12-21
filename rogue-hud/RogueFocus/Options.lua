local _, HUD = ...

-- The Settings canvas and movable editor share the same controls and saved values.
local function label(parent, x, y, text, font)
    local f = parent:CreateFontString(nil, "OVERLAY", font or "GameFontHighlight")
    f:SetPoint("TOPLEFT", parent, "TOPLEFT", x, -y)
    f:SetText(text)
    return f
end

local function button(parent, x, y, width, text, action)
    local b = CreateFrame("Button", nil, parent, "UIPanelButtonTemplate")
    b:SetSize(width, 24)
    b:SetPoint("TOPLEFT", parent, "TOPLEFT", x, -y)
    b:SetText(text)
    b:SetScript("OnClick", action)
    return b
end

local function rect(parent, layer, r, g, b, a)
    local t = parent:CreateTexture(nil, layer)
    t:SetColorTexture(r, g, b, a or 1)
    return t
end

local function highlight(b, selected)
    if not b.selection then
        b.selection = rect(b, "OVERLAY", 1, 0.82, 0.32)
        b.selection:SetPoint("BOTTOMLEFT", b, "BOTTOMLEFT", 5, 1)
        b.selection:SetPoint("BOTTOMRIGHT", b, "BOTTOMRIGHT", -5, 1)
        b.selection:SetHeight(2)
    end
    if selected then
        b:Disable()
        b.selection:Show()
    else
        b:Enable()
        b.selection:Hide()
    end
end

local function register()
    local modern = Settings and Settings.RegisterCanvasLayoutCategory and Settings.RegisterAddOnCategory
    if not modern and not InterfaceOptions_AddCategory then return end
    local page = CreateFrame("Frame", "RogueFocusSettings", UIParent)
    page.name = "Rogue Focus"
    page:Hide()
    if modern then
        local category = Settings.RegisterCanvasLayoutCategory(page, page.name)
        Settings.RegisterAddOnCategory(category)
    else
        InterfaceOptions_AddCategory(page)
    end
    return page
end

function HUD.createOptions(db, get, change, edit, bounds, command)
    local window = CreateFrame("Frame", "RogueFocusEditor", UIParent)
    window:Hide()
    window:SetFrameStrata("DIALOG")
    window:SetSize(390, 444)
    window:SetPoint("LEFT", UIParent, "LEFT", 30, 0)
    window:SetMovable(true)
    window:SetClampedToScreen(true)
    window:EnableMouse(true)
    window:RegisterForDrag("LeftButton")
    window:SetScript("OnDragStart", function(self) self:StartMoving() end)
    window:SetScript("OnDragStop", function(self) self:StopMovingOrSizing() end)
    rect(window, "BACKGROUND", 0.035, 0.05, 0.065, 0.97):SetAllPoints(window)
    if UISpecialFrames then table.insert(UISpecialFrames, "RogueFocusEditor") end

    local part, refreshing = "hud", false
    local views = {}
    local function refresh()
        refreshing = true
        for _, draw in ipairs(views) do draw() end
        refreshing = false
    end
    local function selectPart(key)
        part = key
        if window:IsShown() then edit(part) end
        refresh()
    end

    local function populate(parent)
        local floating = parent == window
        label(parent, 16, 15, "Rogue Focus", "GameFontNormalLarge")
        if floating then
            button(parent, 294, 11, 80, "Done", function() window:Hide() end)
        end
        local arcs = button(parent, 16, 45, 177, "Crescents", function() command("arcs") end)
        local panel = button(parent, 197, 45, 177, "Compact", function() command("panel") end)
        label(parent, 16, 84, "Edit position and opacity", "GameFontNormal")
        local sections = {}
        local function section(key, title, x, width)
            sections[key] = button(parent, x, 102, width, title, function() selectPart(key) end)
        end
        section("hud", "Whole HUD", 16, 90)
        section("player", "Player", 108, 63)
        section("target", "Target", 173, 64)
        section("bars", "Resource bars", 108, 129)
        section("combo", "CP", 239, 53)
        section("timers", "Timers", 294, 80)

        local rows = {}
        local function row(y, title, key, lo, hi, suffix, global)
            local line = CreateFrame("Frame", nil, parent)
            line:SetSize(358, 32)
            line:SetPoint("TOPLEFT", parent, "TOPLEFT", 16, -y)
            label(line, 0, 8, title)
            local number = label(line, 243, 8, "", "GameFontNormal")
            local slider = CreateFrame("Slider", nil, line)
            slider:SetPoint("LEFT", line, "LEFT", 88, 0)
            slider:SetSize(145, 24)
            slider:SetOrientation("HORIZONTAL")
            slider:SetMinMaxValues(lo or -1, hi or 1)
            slider:SetValueStep(1)
            if slider.SetObeyStepOnDrag then slider:SetObeyStepOnDrag(true) end
            slider:EnableMouse(true)
            local track = rect(slider, "BACKGROUND", 0.26, 0.30, 0.35)
            track:SetSize(145, 5)
            track:SetPoint("CENTER")
            local thumb = rect(slider, "OVERLAY", 1, 0.82, 0.32)
            thumb:SetSize(10, 18)
            slider:SetThumbTexture(thumb)
            local factor = key == "scale" and 100 or 1
            local function write(v)
                if refreshing then return end
                local n = math.max(lo, math.min(hi, math.floor(v + 0.5)))
                change(global and "hud" or part, key, n / factor)
            end
            slider:SetScript("OnValueChanged", function(_, v) write(v) end)
            button(line, 296, 3, 29, "-", function() write(slider:GetValue() - 1) end)
            button(line, 329, 3, 29, "+", function() write(slider:GetValue() + 1) end)
            rows[#rows + 1] = function()
                if key == "gap" and not db.arcs then line:Hide() return end
                line:Show()
                if key == "x" or key == "y" then
                    local minimum, maximum = bounds(part, key)
                    if minimum ~= lo or maximum ~= hi then
                        lo, hi = minimum, maximum
                        slider:SetMinMaxValues(lo, hi)
                    end
                end
                local n = math.floor(get(global and "hud" or part, key) * factor + 0.5)
                slider:SetValue(n)
                number:SetText(math.floor(slider:GetValue() + 0.5) .. suffix)
            end
        end
        row(133, "Horizontal", "x", nil, nil, "")
        row(167, "Vertical", "y", nil, nil, "")
        row(201, "Opacity", "opacity", 0, 100, "%")
        label(parent, 16, 246, "Entire layout", "GameFontNormal")
        row(264, "Scale", "scale", 60, 200, "%", true)
        row(298, "Backdrop", "background", 0, 100, "%", true)
        row(332, "Arc gap", "gap", 0, 64, "", true)
        button(parent, 16, 374, 177, "Reset selected", function() change(part, "reset") end)
        button(parent, 197, 374, 177, "Reset layout", function() command("reset") end)
        label(parent, 16, 412, floating and "Drag the selected part or use + and - to fine-tune."
            or "Type /rhud out of combat to drag parts in a live preview.", "GameFontHighlightSmall")

        views[#views + 1] = function()
            highlight(arcs, db.arcs)
            highlight(panel, not db.arcs)
            for key, b in pairs(sections) do
                highlight(b, key == part)
                local arcOnly = key == "player" or key == "target"
                if (key == "bars" and db.arcs) or (arcOnly and not db.arcs) then
                    b:Hide()
                else
                    b:Show()
                end
            end
            for _, draw in ipairs(rows) do draw() end
        end
    end

    populate(window)
    local page = register()
    if page then
        populate(page)
        page:SetScript("OnShow", refresh)
    end
    window:SetScript("OnShow", function() selectPart("hud") end)
    window:SetScript("OnHide", function() edit(nil) end)
    return {
        refresh = refresh,
        isOpen = function() return window:IsShown() end,
        close = function() window:Hide() end,
        toggle = function() if window:IsShown() then window:Hide() else window:Show() end end,
        selectHUD = function() selectPart("hud") end,
    }
end
