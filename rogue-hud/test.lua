-- From the repository root, run with Lua 5.1. This file is not part of the addon.
local HUD = {}
local function load(name)
    assert(loadfile("rogue-hud/RogueFocus/" .. name .. ".lua"))("RogueFocus", HUD)
end
load("State")
load("Crescents")

local now, power, cap, hp, combo = 100, 75, 110, 600, 4
local powerType, value, maxPower = 0, 1250, 2500
local enemy, combat = true, true
local aura, cd = {}, {}
function UnitClass() return "Rogue", "ROGUE" end
function GetTime() return now end
function UnitPowerType(unit) assert(unit == "target") return powerType end
function UnitPower(unit, kind)
    if unit == "target" then assert(kind == powerType) return value end
    if kind == 3 then return power else return combo end
end
function UnitPowerMax(unit, kind)
    if unit == "target" then assert(kind == powerType) return maxPower end
    return cap
end
function UnitExists() return enemy end
function UnitCanAttack() return enemy end
function UnitIsDeadOrGhost() return hp == 0 end
function UnitHealth(unit) return unit == "player" and 4500 or hp end
function UnitHealthMax(unit) return unit == "player" and 5000 or 1000 end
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
assert(not HUD.read(now).points and not HUD.read(now).power)
enemy,combat=false,false
assert(not HUD.read(now).points and not HUD.read(now).hp)
check("slice","idle","—")
print("Cooldown, GCD, Energy, buff and target tests passed.")

local root, events
local labels, arcs = {}, {}
local function widget()
    local w={visible=true,scripts={},scale=1}
    for _,k in ipairs({"SetAllPoints","ClearAllPoints","SetFont","SetTextColor","SetJustifyH",
        "SetMovable","SetFrameStrata","SetClampedToScreen","SetRotation","SetWidth",
        "SetColorTexture","RegisterForDrag","RegisterUnitEvent","RegisterEvent",
        "StartMoving","StopMovingOrSizing"}) do w[k]=function()end end
    function w:SetPoint(...)self.point={...}end
    function w:SetSize(width,height)self.width,self.height=width,height end
    function w:SetTexCoord(...)self.uv={...}end
    function w:SetVertexColor(...)self.color={...}end
    function w:SetTexture(path)
        if path=="Interface\\AddOns\\RogueFocus\\Crescent.tga" then arcs[#arcs+1]=self end
    end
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
function CreateFrame(kind,name,parent)
    local w=widget()
    if name then root=w elseif not parent then events=w end
    return w
end
RogueFocusDB={x=12,y=-180,scale=0.9}
load("RogueFocus")
local function event(k)events.scripts.OnEvent(events,k)end
event("PLAYER_LOGIN")
assert(not root.visible)
assert(RogueFocusDB.arcs and root.scale==1 and #arcs==8)
assert(HUD.sample(0).powerType==0 and HUD.sample(4).powerType==3 and HUD.sample(8).powerType==1)
local cmd=SlashCmdList.ROGUEFOCUS
cmd("test")
assert(root.visible and not root.mouse)
cmd("unlock")
assert(root.mouse)
root.scripts.OnDragStop(root)
assert(RogueFocusDB.arcX==100 and RogueFocusDB.arcY==-100)
cmd("scale 1.25")
assert(root.scale==1.25)
combat,enemy,hp,combo,power=true,true,700,2,91
labels={}
event("PLAYER_REGEN_DISABLED")
assert(not root.mouse and root.visible)
assert(labels["2 CP"] and labels["Energy  91 / 110"] and labels["Target  700  ·  70%"])
assert(labels["You  4500  ·  90%"] and labels["Mana  1250 / 2500"])
assert(arcs[2].uv[1]==0 and arcs[2].uv[2]==1)
assert(arcs[8].uv[1]==1 and arcs[8].uv[2]==0 and arcs[8].uv[3]==0.5 and arcs[8].uv[4]==1)
assert(math.abs(arcs[8].height - 160*0.86)<0.001)
cmd("gap 26")
assert(arcs[1].point[4]==-106 and arcs[5].point[4]==106)
powerType,value,maxPower=1,0,100
event("PLAYER_TARGET_CHANGED")
assert(labels["Rage  0 / 100"] and arcs[7].visible and not arcs[8].visible)
powerType,value,hp=3,100,200
event("PLAYER_TARGET_CHANGED")
assert(labels["Energy  100 / 100"] and arcs[8].visible and arcs[8].color[2]==0.85)
assert(arcs[6].color[1]==1 and arcs[6].color[2]==0.36)
maxPower=0
event("PLAYER_TARGET_CHANGED")
assert(not arcs[7].visible and not arcs[8].visible)
powerType,hp=secret,secret
event("PLAYER_TARGET_CHANGED")
assert(not arcs[5].visible and not arcs[6].visible and not arcs[7].visible)
hp=700
cmd("panel")
assert(root.scale==0.9 and root.point[4]==12 and root.point[5]==-180 and labels["HP  700   70%"])
cmd("arcs")
assert(root.scale==1.25 and RogueFocusDB.gap==26)
cmd("panel")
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
cmd("arcs")
cmd("reset")
assert(root.scale==1 and RogueFocusDB.arcY==-57 and RogueFocusDB.gap==14)
assert(not arcs[5].visible and not arcs[7].visible)
print("Crescent geometry, layout settings and resource changes passed.")
cmd("pulse")
assert(not RogueFocusDB.pulse)
C_UnitAuras,C_Spell,GetComboPoints=nil,nil,nil
function GetSpellCooldown()return now,8,1 end
function UnitBuff(_,i) if i==1 then return "Slice and Dice",nil,nil,nil,nil,now+5,nil,nil,nil,6774 end end
check("slice","active","5.0s")
check("shank","idle","8.0s")
print("Panel, drag, preview, restricted values and legacy API tests passed.")
