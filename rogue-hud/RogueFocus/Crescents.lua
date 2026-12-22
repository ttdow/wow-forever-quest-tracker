local _, HUD = ...

-- One half-ring mirrored for the right side. In 320-unit coordinates the
-- visible strip runs from y = -132 to +132 with a centreline radius of 150.
local texture = "Interface\\AddOns\\RogueFocus\\Crescent.tga"
local halfAngle = math.asin(132 / 150)
local inner = 0.86
local resources = {
    [0] = { "Mana", 0.27, 0.65, 1 },
    [1] = { "Rage", 1, 0.25, 0.19 },
    [2] = { "Focus", 1, 0.55, 0.18 },
    [3] = { "Energy", 1, 0.85, 0.19 },
    [6] = { "Runic", 0.29, 0.9, 1 },
}
local other = { "Power", 0.78, 0.65, 1 }
local health = { "HP", 0.27, 1, 0.57 }
local low = { "HP", 1, 0.36, 0.28 }
local high = { "Energy", 1, 0.57, 0.14 }

local function arc(parent, side, scale)
    local ring = {}
    local left, right = 0, 1
    if side == 1 then left, right = 1, 0 end
    local back = parent:CreateTexture(nil, "BACKGROUND")
    back:SetSize(160 * scale, 320 * scale)
    back:SetTexture(texture)
    back:SetTexCoord(left, right, 0, 1)
    back:SetVertexColor(0.22, 0.25, 0.30, 0.88)
    local fill = parent:CreateTexture(nil, "ARTWORK")
    fill:SetTexture(texture)
    fill:SetPoint("BOTTOMLEFT", back, "BOTTOMLEFT")
    local text = parent:CreateFontString(nil, "OVERLAY", "GameFontNormal")
    text:SetFont(STANDARD_TEXT_FONT, 16, "OUTLINE")
    text:SetSize(200, 22)

    back:SetPoint("CENTER", parent, "TOP", side * (80 * scale - 80), -161)
    text:SetPoint("TOP", parent, "TOP", side * 28, scale == 1 and -2 or -297)

    -- Native status bars accept health and power even when Lua cannot compute
    -- a fill percentage for the custom texture.
    local native
    function ring:draw(value, cap, color, isHealth, protected)
        if protected then
            if not native then
                native = CreateFrame("StatusBar", nil, parent)
                native:SetAllPoints(back)
                native:SetOrientation("VERTICAL")
                -- The status bar rewrites its fill coordinates when its value
                -- changes. Mirror a stationary mask instead of the fill.
                native:SetStatusBarTexture("Interface\\Buttons\\WHITE8X8")
                local mask = native:CreateMaskTexture()
                mask:SetTexture(texture, "CLAMPTOBLACKADDITIVE", "CLAMPTOBLACKADDITIVE")
                mask:SetAllPoints(back)
                mask:SetTexCoord(left, right, 0, 1)
                native:GetStatusBarTexture():AddMaskTexture(mask)
            end
            back:Show()
            fill:Hide()
            text:Hide()
            local rangeOK = pcall(native.SetMinMaxValues, native, 0, protected[2])
            local valueOK = rangeOK and pcall(native.SetValue, native, protected[1])
            if valueOK then
                native:SetStatusBarColor(color[2], color[3], color[4])
                native:Show()
            else
                native:Hide()
            end
            return
        end
        if native then native:Hide() end
        if not value or not cap or cap <= 0 then
            back:Hide()
            fill:Hide()
            text:Hide()
            return
        end
        back:Show()
        text:Show()
        local fraction = math.max(0, math.min(1, value / cap))
        if isHealth and fraction <= 0.25 then color = low end
        fill:SetVertexColor(color[2], color[3], color[4])
        if fraction > 0 then
            -- Clip from the top while preserving the original texture scale.
            -- Equal changes in value travel equal distances along the arc.
            local height = 160 + 150 * math.sin((2 * fraction - 1) * halfAngle)
            fill:SetSize(160 * scale, height * scale)
            fill:SetTexCoord(left, right, 1 - height / 320, 1)
            fill:Show()
        else
            fill:Hide()
        end
        text:SetTextColor(color[2], color[3], color[4])
        if isHealth then
            local percent = math.ceil(100 * math.min(value, cap) / cap)
            text:SetText(string.format("%s  %d  ·  %d%%", side < 0 and "You" or "Target", value, percent))
        else
            text:SetText(string.format("%s  %d / %d", color[1], value, cap))
        end
    end
    return ring
end

function HUD.createCrescents(parent)
    local frame = CreateFrame("Frame", nil, parent)
    frame:SetAllPoints(parent)
    local function side()
        local group = CreateFrame("Frame", nil, frame)
        group:SetSize(160, 322)
        return group
    end
    frame.player, frame.target = side(), side()
    local playerHP, energy = arc(frame.player, -1, 1), arc(frame.player, -1, inner)
    local targetHP, power = arc(frame.target, 1, 1), arc(frame.target, 1, inner)
    local mark = frame.player:CreateTexture(nil, "OVERLAY")
    mark:SetSize(20, 2)
    mark:SetColorTexture(1, 1, 0.90, 1)
    local lastAngle
    function frame:render(s, db)
        local p = s.protected or {}
        playerHP:draw(s.playerHP, s.playerMaxHP, health, true, p.playerHP)
        targetHP:draw(s.hp, s.maxHP, health, true, p.hp)
        power:draw(s.power, s.maxPower, resources[s.powerType] or other, false, p.power)
        local limit = s.cap and s.cap - db.gain
        energy:draw(s.energy, s.cap, s.energy and limit and s.energy > limit and high or resources[3], false, p.energy)
        if s.energy and limit and limit > 0 and db.gain > 0 then
            local angle = (2 * limit / s.cap - 1) * halfAngle
            if angle ~= lastAngle then
                mark:ClearAllPoints()
                mark:SetPoint("CENTER", self.player, "TOP", 80 - inner * 150 * math.cos(angle),
                    -161 + inner * 150 * math.sin(angle))
                mark:SetRotation(-angle)
                lastAngle = angle
            end
            mark:Show()
        else mark:Hide() end
    end
    return frame
end
