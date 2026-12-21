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

    function ring:place(gap)
        back:ClearAllPoints()
        back:SetPoint("CENTER", parent, "TOP", side * (80 * scale + gap), -161)
        text:ClearAllPoints()
        text:SetPoint("TOP", parent, "TOP", side * (108 + gap), scale == 1 and -2 or -297)
    end

    function ring:draw(value, cap, color, isHealth)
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
    local playerHP, energy = arc(frame, -1, 1), arc(frame, -1, inner)
    local targetHP, power = arc(frame, 1, 1), arc(frame, 1, inner)
    local mark = frame:CreateTexture(nil, "OVERLAY")
    mark:SetSize(20, 2)
    mark:SetColorTexture(1, 1, 0.90, 1)
    local lastAngle, lastGap
    function frame:place(gap)
        playerHP:place(gap)
        energy:place(gap)
        targetHP:place(gap)
        power:place(gap)
    end
    function frame:render(s, db)
        playerHP:draw(s.playerHP, s.playerMaxHP, health, true)
        targetHP:draw(s.hp, s.maxHP, health, true)
        power:draw(s.power, s.maxPower, resources[s.powerType] or other)
        local limit = s.cap and s.cap - db.gain
        energy:draw(s.energy, s.cap, s.energy and limit and s.energy > limit and high or resources[3])
        if s.energy and limit and limit > 0 and db.gain > 0 then
            local angle = (2 * limit / s.cap - 1) * halfAngle
            if angle ~= lastAngle or db.gap ~= lastGap then
                mark:ClearAllPoints()
                mark:SetPoint("CENTER", frame, "TOP", -db.gap - inner * 150 * math.cos(angle),
                    -161 + inner * 150 * math.sin(angle))
                mark:SetRotation(-angle)
                lastAngle, lastGap = angle, db.gap
            end
            mark:Show()
        else mark:Hide() end
    end
    return frame
end
