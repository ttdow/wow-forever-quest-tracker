-- From the repository root, run with Lua 5.1. This file is not part of the addon.
local HUD = {}
local function load(name)
    assert(loadfile("rogue-hud/RogueFocus/" .. name .. ".lua"))("RogueFocus", HUD)
end
load("State")

local now, power, cap, hp, combo = 100, 75, 110, 600, 4
local enemy, combat = true, true
local aura, cd = {}, {}
function UnitClass() return "Rogue", "ROGUE" end
function GetTime() return now end
function UnitPower(unit, kind) if kind == 3 then return power else return combo end end
function UnitPowerMax() return cap end
function UnitExists() return enemy end
function UnitCanAttack() return enemy end
function UnitIsDeadOrGhost() return hp == 0 end
function UnitHealth() return hp end
function UnitHealthMax() return 1000 end
function UnitAffectingCombat() return combat end
function InCombatLockdown() return combat end
function GetComboPoints(p,t) assert(p=="player" and t=="target") return combo end
local secret = {}
function issecretvalue(v) return v==secret end
C_UnitAuras = { GetPlayerAuraBySpellID = function(id) return aura[id] end }
C_Spell = { GetSpellCooldown = function(id) return cd[id] end, GetSpellTexture = function(id) return id end }
local function check(key, expected, expectedText)
    HUD.refreshAuras()
    local text, note, kind = HUD.cue(key, HUD.read(now), 35)
    assert(kind == expected, key .. ": got " .. kind .. ", expected " .. expected)
    if expectedText then assert(text == expectedText, text) end
    return note
end

check("shank","idle","—")
cd[1329549] = {startTime=now,duration=8}
aura[1310703] = {expirationTime=now+6}
assert(check("shank","idle","8.0s")=="Venom 6.0s")
now=106
check("shank","soon","2.0s")
now=108
check("shank","ready","Ready")
power=76
assert(check("shank","soon")=="Spend first")
power=75
cd[1329549]={startTime=now,duration=1}
check("shank","ready","Ready")
cd[1329549]={startTime=secret,duration=secret}
check("shank","idle","—")
aura[6774]={expirationTime=now+13.05}
check("slice","active","14s")
now=119
assert(check("slice","soon")=="Refresh")
combo=0
assert(check("slice","soon")=="Build 1 CP")
combo=1
power=18
now=120.5
assert(check("slice","urgent")=="Pool 25")
now=122
check("slice","urgent","Down")
aura[6774]=nil
aura[5171]={expirationTime=now+9}
check("slice","active","9.0s")
cd[13877]={startTime=now,duration=120}
cd[1259799]={startTime=now,duration=180}
aura[13877]={expirationTime=now+15}
aura[1259799]={expirationTime=now+15}
assert(check("flurry","active","15s")=="CD 2:00")
assert(check("light","active","15s")=="CD 3:00")
now=now+12
check("flurry","soon","3.0s")
now=now+3
check("light","idle","2:45")
now=now+100
check("flurry","soon","5.0s")
now=now+5
check("flurry","ready","Ready")
assert(HUD.read(now).points==1)
hp=0
assert(not HUD.read(now).points)
enemy,combat=false,false
assert(not HUD.read(now).points and not HUD.read(now).hp)
check("slice","idle","—")
print("Cooldown, GCD, Energy, buff and target tests passed.")

local root, events
local labels={}
local function widget()
    local w={visible=true,scripts={},scale=1}
    for _,k in ipairs({"SetPoint","ClearAllPoints","SetFont","SetTextColor","SetJustifyH",
        "SetMovable","SetFrameStrata","SetClampedToScreen","SetTexCoord","SetWidth","SetSize",
        "SetTexture","SetColorTexture","RegisterForDrag","RegisterUnitEvent","RegisterEvent",
        "StartMoving","StopMovingOrSizing"}) do w[k]=function()end end
    function w:SetScript(k,v)self.scripts[k]=v end
    function w:CreateTexture()return widget()end
    function w:CreateFontString()return widget()end
    function w:Hide()self.visible=false end
    function w:Show()self.visible=true end
    function w:EnableMouse(value)self.mouse=value end
    function w:SetText(text) labels[text]=true end
    function w:SetScale(scale)self.scale=scale end
    function w:GetEffectiveScale()return self.scale end
    function w:GetCenter()if self==root then return 600,300 else return 500,400 end end
    return w
end
UIParent=widget()
SlashCmdList={}
function CreateFrame(kind,name)
    local w=widget()
    if name then root=w else events=w end
    return w
end
load("RogueFocus")
local function event(k)events.scripts.OnEvent(events,k)end
event("PLAYER_LOGIN")
assert(not root.visible)
local cmd=SlashCmdList.ROGUEFOCUS
cmd("test")
assert(root.visible and not root.mouse)
cmd("unlock")
assert(root.mouse)
root.scripts.OnDragStop(root)
assert(RogueFocusDB.x==100 and RogueFocusDB.y==-100)
cmd("scale 1.25")
assert(root.scale==1.25)
combat,enemy,hp,combo,power=true,true,700,2,91
labels={}
event("PLAYER_REGEN_DISABLED")
assert(not root.mouse and root.visible)
assert(labels["2 CP"] and labels["Energy  91 / 110"] and labels["HP  700   70%"])
hp,power,combo=secret,secret,secret
events.scripts.OnUpdate(events,0.1)
assert(labels["Target HP  —"] and labels["Energy  —"])
cmd("test")
combat,enemy=false,false
event("PLAYER_TARGET_CHANGED")
assert(not root.visible)
cmd("always")
assert(root.visible)
cmd("reset")
assert(RogueFocusDB.x==0 and RogueFocusDB.y==-155 and root.scale==1)
cmd("pulse")
assert(not RogueFocusDB.pulse)
C_UnitAuras,C_Spell,GetComboPoints=nil,nil,nil
function GetSpellCooldown()return now,8,1 end
function UnitBuff(_,i) if i==1 then return "Slice and Dice",nil,nil,nil,nil,now+5,nil,nil,nil,6774 end end
check("slice","active","5.0s")
check("shank","idle","8.0s")
print("Panel, drag, preview, restricted values and legacy API tests passed.")
