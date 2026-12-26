-- From the repository root, run with Lua 5.1. This file is not part of the addon.
local HUD = {}
local function load(name)
    assert(loadfile("rogue-hud/RogueFocus/" .. name .. ".lua"))("RogueFocus", HUD)
end
load("State")
load("Crescents")
load("Options")

local now, power, cap, hp, combo = 100, 75, 110, 600, 4
local powerType, value, maxPower = 0, 1250, 2500
local enemy, combat = true, true
local secret = {}
local aura, cd = {}, {}
function UnitClass() return "Rogue", "ROGUE" end
function GetTime() return now end
function UnitPowerType(unit) assert(unit == "target") return powerType end
function UnitPower(unit, kind)
    if unit == "target" then assert(kind == powerType or (kind == nil and powerType == secret)) return value end
    if kind == 3 then return power else return combo end
end
function UnitPowerMax(unit, kind)
    if unit == "target" then assert(kind == powerType or (kind == nil and powerType == secret)) return maxPower end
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
check("slice","active","13.1s")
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
assert(check("flurry","active","15.0s")=="CD 2:00")
assert(check("light","active","15.0s")=="CD 3:00")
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

-- A late buff, a refresh missed by UNIT_AURA, and removal without another event.
now=500
aura,cd={},{}
HUD.refreshAuras()
local indexed
C_UnitAuras.GetAuraDataByIndex=function(unit,i,filter)
    assert(unit=="player" and filter=="HELPFUL")
    if i==1 then return indexed end
end
indexed={spellId=6774,expirationTime=now+13.05}
local protectedValue = issecretvalue
issecretvalue = nil -- exercise a legacy client with numeric timestamps
assert(HUD.timer(HUD.read(now+0.25).sliceLeft)=="12.8s")
indexed.expirationTime=now+17.9
assert(HUD.timer(HUD.read(now+0.5).sliceLeft)=="17.4s")
issecretvalue = protectedValue
indexed={spellId=secret,expirationTime=secret}
local hiddenSlice = HUD.read(now+0.75)
assert(hiddenSlice.sliceEstimated and HUD.timer(hiddenSlice.sliceLeft)=="17.2s")
C_UnitAuras.GetAuraDataByIndex=nil
function GetSpellCooldown(id) if id==1329549 then return now,8,1 end end
assert(HUD.read(now+1).shank==7)
GetSpellCooldown=nil
assert(HUD.read(now+2).shank==6)
assert(not HUD.read(now+8).shank)
now=520
cd[1329549]={startTime=0,duration=0}
HUD.cast(1329549,now,35)
assert(HUD.cue("shank",HUD.read(now),35)=="8.0s")
cd[1329549]={startTime=now,duration=8.4}
assert(HUD.cue("shank",HUD.read(now+0.3),35)=="8.1s")
cd[1329549]={startTime=now+2,duration=1}
assert(HUD.cue("shank",HUD.read(now+2),35)=="6.4s")
cd[1329549]={startTime=0,duration=0}
assert(HUD.cue("shank",HUD.read(now+3),35)=="5.4s")
assert(HUD.read(now+8.4).shank==0)
HUD.cast(13877,now,35)
HUD.cast(1259799,now,35)
HUD.cast(secret,now,35)
assert(HUD.cue("flurry",HUD.read(now+15),35)=="1:45")
assert(HUD.cue("light",HUD.read(now+15),35)=="2:45")
now=800
assert(not HUD.read(now).light and not HUD.read(now).flurry)
print("Late aura updates, cast timing and cooldown recovery passed.")

local root, events, editor, canvas
local controls={}
local labels, arcs = {}, {}
local function widget()
    local w={visible=true,scripts={},scale=1}
    for _,k in ipairs({"SetAllPoints","ClearAllPoints","SetFont","SetTextColor","SetJustifyH",
        "SetMovable","SetFrameStrata","SetClampedToScreen","SetRotation","SetWidth",
        "SetColorTexture","RegisterForDrag","RegisterUnitEvent","RegisterEvent",
        "SetOrientation","SetValueStep","SetObeyStepOnDrag","SetThumbTexture",
        "StartMoving","StopMovingOrSizing"}) do w[k]=function()end end
    function w:SetAlpha(a)self.alpha=a end
    function w:GetHeight()return self.height end
    function w:GetWidth()return self.width end
    function w:Enable()self.enabled=true end
    function w:Disable()self.enabled=false end
    function w:SetHeight(v)self.height=v end
    function w:SetMinMaxValues(lo,hi)self.lo,self.hi=lo,hi end
    function w:SetValue(v)
        self.value=math.max(self.lo,math.min(self.hi,v))
        if self.scripts.OnValueChanged then self.scripts.OnValueChanged(self,self.value) end
    end
    function w:GetValue()return self.value end
    function w:SetPoint(...)self.point={...}end
    function w:SetAllPoints(region)self.anchor=region end
    function w:SetSize(width,height)self.width,self.height=width,height end
    function w:SetTexCoord(...)self.uv={...}end
    function w:SetVertexColor(...)self.color={...}end
    function w:SetTexture(path)
        self.texturePath=path
        if path=="Interface\\AddOns\\RogueFocus\\Crescent.tga"
            or path=="Interface\\AddOns\\RogueFocus\\CrescentRight.tga" then arcs[#arcs+1]=self end
    end
    function w:SetScript(k,v)self.scripts[k]=v end
    function w:CreateTexture()return widget()end
    function w:CreateFontString()return widget()end
    function w:Hide()
        if not self.visible then return end
        self.visible=false
        if self.scripts.OnHide then self.scripts.OnHide(self) end
    end
    function w:Show()
        if self.visible then return end
        self.visible=true
        if self.scripts.OnShow then self.scripts.OnShow(self) end
    end
    function w:IsShown()return self.visible end
    function w:EnableMouse(value)self.mouse=value end
    function w:SetText(text) self.text=text labels[text]=true end
    function w:SetScale(scale)self.scale=scale end
    function w:GetEffectiveScale()return self.scale * (self.parent and self.parent:GetEffectiveScale() or 1) end
    function w:GetCenter()return self.cx or 500,self.cy or 400 end
    return w
end
UIParent=widget()
UIParent:SetSize(1000,800)
SlashCmdList={}
UISpecialFrames={}
Settings={
    RegisterCanvasLayoutCategory=function(page,name)
        assert(name=="Rogue Focus")
        canvas=page
        return page
    end,
    RegisterAddOnCategory=function(page)assert(page==canvas)end,
}
function CreateFrame(kind,name,parent)
    local w=widget()
    w.kind,w.parent=kind,parent
    controls[#controls+1]=w
    if kind=="Cooldown" then
        w.SetDrawSwipe=function()end
        w.SetDrawEdge=function()end
        w.SetHideCountdownNumbers=function()end
        w.SetCooldownFromDurationObject=function(self, duration) self.durationObject=duration end
    elseif kind=="StatusBar" then
        w.CreateMaskTexture=function()return widget()end
        w.SetStatusBarTexture=function(self, path)
            assert(not self.visible and not self.anchor.visible)
            self.statusTexture=widget()
            self.statusTexture.path=path
        end
        w.SetStatusBarColor=function()end
        w.SetValue=function(self,value)
            self.nativeValue=value
            self.statusTexture:SetTexCoord(0,1,0,1)
        end
    end
    if name=="RogueFocusPanel" then root=w
    elseif name=="RogueFocusEditor" then editor=w
    elseif not parent then events=w end
    return w
end
RogueFocusDB={x=12,y=-180,scale=0.9}
load("RogueFocus")
local function event(k,...)events.scripts.OnEvent(events,k,...)end
event("PLAYER_LOGIN")
assert(not root.visible)
assert(RogueFocusDB.arcs and root.scale==1 and #arcs==8)
assert(HUD.sample(0).powerType==0 and HUD.sample(4).powerType==3 and HUD.sample(8).powerType==1)
local cmd=SlashCmdList.ROGUEFOCUS
cmd("test")
assert(root.visible and not root.mouse)
local output, originalPrint = {}, print
print=function(line)output[#output+1]=line end
cmd("timers")
print=originalPrint
assert(#output==5 and output[1]:find("preview") and output[2]:find("CD Ready"))
assert(output[3]:find("Slice and Dice  Buff —",1,true))
cmd("unlock")
assert(root.mouse)
root.cx,root.cy=500,343
root.scripts.OnDragStart(root)
root.cx,root.cy=600,300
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
event("UNIT_SPELLCAST_SUCCEEDED","party1","cast",1329549)
assert(not labels["8.0s"])
event("UNIT_SPELLCAST_SUCCEEDED","player","cast",1329549)
assert(labels["8.0s"])
now=now+0.4
cd[1329549]={startTime=now-0.4,duration=8}
events.scripts.OnUpdate(events,0.1)
assert(labels["7.6s"])
assert(arcs[2].uv[1]==0 and arcs[2].uv[2]==1)
assert(arcs[8].texturePath=="Interface\\AddOns\\RogueFocus\\CrescentRight.tga")
assert(arcs[8].uv[1]==0 and arcs[8].uv[2]==1 and arcs[8].uv[3]==0.5 and arcs[8].uv[4]==1)
assert(math.abs(arcs[8].height - 160*0.86)<0.001)
cmd("gap 26")
local player,target=arcs[1].point[2],arcs[5].point[2]
assert(player.point[4]==-106 and target.point[4]==106)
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
powerType,hp,value=secret,secret,secret
event("PLAYER_TARGET_CHANGED")
assert(not arcs[5].visible and not arcs[6].visible and not arcs[7].visible and not arcs[8].visible)
local nativeHealth
for _, control in ipairs(controls) do
    if control.kind=="StatusBar" and control.visible then
        assert(not nativeHealth, "A target without a power pool should only show its health crescent")
        nativeHealth=control
    end
end
assert(nativeHealth and nativeHealth.nativeValue==secret)
assert(nativeHealth.anchor==arcs[5])
assert(nativeHealth.statusTexture.path==arcs[5].texturePath)
assert(nativeHealth.statusTexture.uv[1]==0 and nativeHealth.statusTexture.uv[2]==1)
maxPower=100
event("PLAYER_TARGET_CHANGED")
local nativePower
for _, control in ipairs(controls) do
    if control.kind=="StatusBar" and control.visible and control.anchor==arcs[7] then nativePower=control end
end
assert(nativePower and nativePower.statusTexture.path==arcs[7].texturePath)
assert(not arcs[7].visible and not arcs[8].visible)
hp,value,maxPower=700,0,0
event("PLAYER_TARGET_CHANGED")
assert(arcs[5].visible and arcs[6].visible and not nativeHealth.visible and not nativePower.visible)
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
local function click(parent,text)
    for _,button in ipairs(controls) do
        if button.parent==parent and button.text==text and button.visible and button.enabled~=false then
            button.scripts.OnClick(button)
            return
        end
    end
    error("No button "..text)
end
local function slider(parent,index)
    for _,control in ipairs(controls) do
        if control.kind=="Slider" and control.parent.parent==parent then
            index=index-1
            if index==0 then return control end
        end
    end
    error("Missing slider")
end
assert(canvas and editor and not editor.visible)
canvas:Show()
slider(canvas,3):SetValue(74)
assert(root.alpha==0.74 and not root.mouse)
click(canvas,"Target")
slider(canvas,1):SetValue(35)
slider(canvas,2):SetValue(-11)
slider(canvas,3):SetValue(55)
slider(canvas,5):SetValue(25)
assert(target.alpha==0.55 and target.point[4]==129 and target.point[5]==46)
assert(player.alpha==1 and RogueFocusDB.arcParts.hud.background==25)
canvas:Hide()
cmd("options")
assert(editor.visible and root.mouse and slider(editor,3).value==74)
click(editor,"Player")
assert(player.mouse and not target.mouse and not root.mouse)
player.scripts.OnDragStart(player)
root.cx,root.cy=500,343
player.cx,player.cy=382,410
player.scripts.OnDragStop(player)
assert(slider(editor,1).value==-24 and slider(editor,2).value==10)
click(slider(editor,1).parent,"+")
assert(player.point[4]==-117)
click(editor,"Reset selected")
assert(player.point[4]==-94 and player.point[5]==57 and target.point[4]==129)
click(editor,"Timers")
slider(editor,2):SetValue(-35)
click(editor,"CP")
slider(editor,3):SetValue(0)
assert(RogueFocusDB.arcParts.timers.y==-35 and RogueFocusDB.arcParts.combo.opacity==0)
click(editor,"Compact")
assert(root.alpha==1 and root.mouse and not slider(editor,6).parent.visible)
click(editor,"Resource bars")
slider(editor,2):SetValue(18)
slider(editor,4):SetValue(125)
assert(RogueFocusDB.panelParts.bars.y==18 and root.scale==1.25)
click(editor,"Crescents")
assert(root.alpha==0.74 and root.scale==1 and target.alpha==0.55)
click(editor,"Done")
assert(not editor.visible and not root.mouse)
cmd("")
click(editor,"Target")
combat=true
event("PLAYER_REGEN_DISABLED")
assert(not editor.visible and not target.mouse and not root.mouse)
cmd("options")
assert(not editor.visible)
combat=false
cmd("opacity 120")
assert(root.alpha==1)
cmd("opacity 0")
cmd("")
assert(root.alpha==0 and editor.visible)
click(editor,"Reset layout")
assert(root.alpha==1 and target.alpha==1 and target.point[4]==94 and RogueFocusDB.panelParts.bars.y==18)
cmd("lock")
assert(not editor.visible and not root.mouse)
print("Settings, drag editing, opacity, reset and combat locking passed.")
cmd("pulse")
assert(not RogueFocusDB.pulse)
C_UnitAuras,C_Spell,GetComboPoints=nil,nil,nil
issecretvalue=nil
function GetSpellCooldown()return now,8,1 end
function UnitBuff(_,i) if i==1 then return "Slice and Dice",nil,nil,nil,nil,now+5,nil,nil,nil,6774 end end
check("slice","active","5.0s")
check("shank","idle","8.0s")
print("Panel, drag, preview, restricted values and legacy API tests passed.")
issecretvalue=protectedValue

-- Simulate restarting with the same per-character save on older clients.
cmd("opacity 64")
cmd("options")
click(editor,"Timers")
slider(editor,1):SetValue(46)
slider(editor,3):SetValue(82)
cmd("lock")
Settings,canvas=nil,nil
function InterfaceOptions_AddCategory(page) canvas=page end
load("RogueFocus")
event("PLAYER_LOGIN")
assert(canvas and canvas.name=="Rogue Focus" and root.alpha==0.64)
canvas:Show()
click(canvas,"Timers")
assert(slider(canvas,1).value==46 and slider(canvas,3).value==82)
click(canvas,"Compact")
assert(root.scale==1.25 and root.alpha==1 and slider(canvas,1).hi==168)
click(canvas,"Resource bars")
assert(slider(canvas,2).value==18)
canvas:Hide()
InterfaceOptions_AddCategory,canvas=nil,nil
load("RogueFocus")
event("PLAYER_LOGIN")
SlashCmdList.ROGUEFOCUS("options")
assert(not canvas and editor.visible)
click(editor,"Crescents")
assert(root.alpha==0.64)
enemy,hp=true,100
event("PLAYER_TARGET_CHANGED")
assert(not editor.visible and not root.mouse)
print("Saved layout, legacy settings and standalone editor tests passed.")

-- Two pulls with no usable timer data while the HUD is hidden.
now=1000
combat,enemy,hp,combo,power=true,true,700,2,75
RogueFocusDB.always=false
C_UnitAuras={GetPlayerAuraBySpellID=function(id) return aura[id] end}
C_Spell={GetSpellCooldown=function(id) return cd[id] end}
GetSpellCooldown,UnitBuff=nil,nil
aura,cd={},{}
event("PLAYER_REGEN_DISABLED")
event("UNIT_SPELLCAST_SENT","player","target","first",6774)
combo=1 -- refunded point
event("UNIT_SPELLCAST_SUCCEEDED","player","first",6774)
assert(HUD.cue("slice",HUD.read(now),35)=="17.4s")
aura[6774]={expirationTime=now+17.4,auraInstanceID=56}
event("UNIT_AURA","player",{})
assert(HUD.cue("slice",HUD.read(now),35)=="17.4s")
now=1001
cd[1329549]={startTime=now,duration=8}
event("UNIT_SPELLCAST_SUCCEEDED","player","second",1329549)
now=1002
combat,enemy=false,false
aura[6774]=nil
cd[1329549]={startTime=0,duration=0}
event("UNIT_AURA","player",{})
event("PLAYER_REGEN_ENABLED")
event("PLAYER_TARGET_CHANGED")
assert(not root.visible)
now=1004
events.scripts.OnUpdate(events,2)
assert(not root.visible)
now=1005
labels={}
enemy=true
event("PLAYER_TARGET_CHANGED")
assert(root.visible and labels["12.4s"] and labels["4.0s"] and not labels.Down)
now=1009
assert(HUD.read(now).shank==0)
event("UNIT_AURA","player",{removedAuraInstanceIDs={56}})
assert(not HUD.read(now).sliceLeft)
-- A failed request starts nothing. A success persists through a target change.
event("UNIT_SPELLCAST_SENT","player","target","failed",6774)
assert(not HUD.read(now).sliceLeft)
event("UNIT_SPELLCAST_SENT","player","target","third",6774)
combo=0
event("UNIT_SPELLCAST_SUCCEEDED","player","third",6774)
enemy=false
event("PLAYER_TARGET_CHANGED")
now=1012
enemy=true
event("PLAYER_TARGET_CHANGED")
assert(HUD.cue("slice",HUD.read(now),35)=="10.1s")
event("PLAYER_DEAD")
assert(not HUD.read(now).sliceLeft)
aura[1310703]={expirationTime=now+6}
event("UNIT_AURA","player")
assert(HUD.cue("shank",HUD.read(now),35)=="8.0s")
now=1018
assert(HUD.cue("shank",HUD.read(now),35)=="2.0s")
now=1020
assert(HUD.cue("shank",HUD.read(now),35)=="Ready")
cd[1329549]=nil
event("UNIT_SPELLCAST_SUCCEEDED","player","fourth",1329549)
now=1028
assert(HUD.cue("shank",HUD.read(now),35)=="Ready")
for cp=1,5 do
    combo=cp
    local guid="refresh"..cp
    event("UNIT_SPELLCAST_SENT","player","target",guid,6774)
    combo=0
    event("UNIT_SPELLCAST_SUCCEEDED","player",guid,6774)
    local state=HUD.read(now)
    assert(state.sliceEstimated and math.abs(state.sliceLeft-(6+cp*3)*1.45)<0.001)
    now=now+4
end
now=now+27
assert(not HUD.read(now).sliceLeft)
print("Hidden HUD, successive pulls, combo point spend, removal and Venom recovery passed.")

-- The action button can report a real Shank cooldown when the spell lookup only reports the GCD.
now=1200
function GetActionInfo(slot) if slot==9 then return "spell",1329283 end end
function GetActionCooldown(slot) assert(slot==9) return now-2,8,1 end
C_Spell.GetSpellCooldown=function(id) assert(id) return {startTime=now,duration=1} end
event("ACTIONBAR_SLOT_CHANGED",9)
assert(HUD.read(now).shank==6)
GetActionInfo,GetActionCooldown=nil,nil
event("ACTIONBAR_SLOT_CHANGED",9)

-- Aura event payloads can be available while both lookup methods return nil.
HUD.clearSlice()
now=1210
local auraID=237
event("UNIT_AURA","player",{addedAuras={{spellId=6774,expirationTime=now+13.05,auraInstanceID=auraID}}})
assert(HUD.timer(HUD.read(now).sliceLeft)=="13.1s")
now=1211
C_UnitAuras.GetAuraDataByAuraInstanceID=function(unit,id)
    assert(unit=="player" and id==auraID)
    return {spellId=secret,expirationTime=now+17.4,auraInstanceID=id}
end
event("UNIT_AURA","player",{updatedAuraInstanceIDs={auraID}})
assert(HUD.timer(HUD.read(now).sliceLeft)=="17.4s")
event("UNIT_AURA","player",{removedAuraInstanceIDs={auraID}})
assert(not HUD.read(now).sliceLeft)

-- Restricted timestamps can go straight to the native timer without Lua inspecting them.
local sliceObject, shankObject = {}, {}
C_Spell.GetSpellCooldown=function()return {startTime=secret,duration=secret}end
C_Spell.GetSpellCooldownDuration=function(_,ignoreGCD) assert(ignoreGCD) return shankObject end
C_UnitAuras.GetAuraDuration=function(unit,id) assert(unit=="player" and id==auraID) return sliceObject end
now=1220
event("UNIT_AURA","player",{addedAuras={{spellId=6774,expirationTime=secret,auraInstanceID=auraID}}})
local shown={}
for _, control in ipairs(controls) do
    if control.kind=="Cooldown" and control.visible then shown[control.durationObject]=true end
end
assert(shown[shankObject] and shown[sliceObject])
event("UNIT_AURA","player",{removedAuraInstanceIDs={auraID}})
assert(not HUD.read(now).sliceNative)

-- When available, the combat log can recover masked spellcast events and filter other rogues.
C_Spell.GetSpellCooldownDuration=nil
local source, eventName, spell = "other", "SPELL_CAST_SUCCESS", 1329549
function UnitGUID()return "player"end
function CombatLogGetCurrentEventInfo()return now,eventName,false,source,nil,nil,nil,"player",nil,nil,nil,spell end
now=1230
event("COMBAT_LOG_EVENT_UNFILTERED")
assert(not HUD.read(now).shank)
source="player"
event("COMBAT_LOG_EVENT_UNFILTERED")
assert(HUD.cue("shank",HUD.read(now),35)=="8.0s")
spell,combo=6774,2
event("UNIT_SPELLCAST_SENT","player","target","tracked",6774)
event("UNIT_SPELLCAST_SUCCEEDED","player",secret,secret)
event("COMBAT_LOG_EVENT_UNFILTERED")
assert(HUD.timer(HUD.read(now).sliceLeft)=="17.4s")
now=1230.1
event("UNIT_SPELLCAST_SUCCEEDED","player","tracked",6774)
assert(HUD.timer(HUD.read(now).sliceLeft)=="17.3s")
eventName="SPELL_AURA_REMOVED"
event("COMBAT_LOG_EVENT_UNFILTERED")
assert(not HUD.read(now).sliceLeft)
print("Action bar, aura updates, native timers and combat log fallbacks passed.")

-- Forever rejects the bulk aura lookup during combat. The HUD must never
-- attempt it on this client, and a refused targeted query must stay local.
now=1300
combat,enemy,combo=true,true,1
local bulkQueries=0
C_UnitAuras.GetAuraDataByIndex=function()
    bulkQueries=bulkQueries+1
    error("GetAuraDataByIndex(): Auras cannot be accessed when secret")
end
C_UnitAuras.GetPlayerAuraBySpellID=function() error("Targeted aura unavailable") end
C_UnitAuras.GetAuraDataByAuraInstanceID=function() error("Aura instance unavailable") end
C_Spell.GetSpellCooldown=function(id)
    if id==1329549 then error("Spell cooldown unavailable") end
    return {startTime=now-10,duration=120}
end
event("PLAYER_REGEN_DISABLED")
event("UNIT_SPELLCAST_SENT","player","target","post-denial",6774)
event("UNIT_SPELLCAST_SUCCEEDED","player","post-denial",6774)
event("UNIT_SPELLCAST_SUCCEEDED","player","shank-post-denial",1329549)
event("UNIT_AURA","player",{updatedAuraInstanceIDs={123}})
now=1301
labels={}
events.scripts.OnUpdate(events,1)
assert(bulkQueries==0 and labels["7.0s"] and labels["12.1s"] and labels["1:50"])
event("UNIT_AURA","player",{addedAuras={{spellId=6774,expirationTime=now+16,auraInstanceID=124}}})
assert(HUD.read(now).sliceLeft==16 and HUD.read(now).shank==7)
assert(bulkQueries==0)
print("Protected aura denial leaves the timer update running in combat.")

-- Both long cooldowns continue through zero readings, and removed buffs
-- stop independently of their cooldowns.
now=1400
C_Spell.GetSpellCooldown=function()return {startTime=0,duration=0}end
event("UNIT_SPELLCAST_SUCCEEDED","player","flurry",13877)
event("UNIT_SPELLCAST_SUCCEEDED","player","light",1259799)
now=1402
local flurryText, flurryCD = HUD.cue("flurry",HUD.read(now),35)
local lightText, lightCD = HUD.cue("light",HUD.read(now),35)
assert(flurryText=="13.0s" and flurryCD=="CD 1:58")
assert(lightText=="13.0s" and lightCD=="CD 2:58")
event("UNIT_AURA","player",{addedAuras={{spellId=13877,expirationTime=1415,auraInstanceID=300}}})
assert(HUD.cue("flurry",HUD.read(now),35)=="13.0s")
event("UNIT_AURA","player",{removedAuraInstanceIDs={300}})
assert(HUD.cue("flurry",HUD.read(now),35)=="1:58")
assert(HUD.cue("light",HUD.read(now),35)=="13.0s")
now=1415
assert(HUD.cue("light",HUD.read(now),35)=="2:45")
print("Long buffs and cooldowns recover independently from missing reads.")
output={}
print=function(line)output[#output+1]=line end
cmd("timers")
print=originalPrint
assert(output[4]:find("CD 1:45",1,true) and output[5]:find("CD 2:45",1,true))
for _, line in ipairs(output) do assert(not line:find("~",1,true)) end

-- Each resource gets one fill, including when protection changes mid-fight.
local firstArc, firstControl = #arcs, #controls
local crescentFrame = HUD.createCrescents(UIParent)
local slots = {
    { value="playerHP", cap="playerMaxHP" },
    { value="energy", cap="cap" },
    { value="hp", cap="maxHP" },
    { value="power", cap="maxPower" },
}
local function verifyCrescents(modes)
    local state = { powerType=0, protected={} }
    for i, slot in ipairs(slots) do
        if modes[i]=="custom" then
            state[slot.value],state[slot.cap]=50,100
        elseif modes[i]=="native" then
            state[slot.cap]=100
            state.protected[slot.value]={secret,100}
        else
            state[slot.cap]=0
            state.protected[slot.value]={secret,0}
        end
    end
    crescentFrame:render(state,{gain=35})
    for i, mode in ipairs(modes) do
        local backdrop, fill = arcs[firstArc+2*i-1], arcs[firstArc+2*i]
        local allocated, shown = 0, 0
        for j = firstControl+1,#controls do
            local frame = controls[j]
            if frame.kind=="StatusBar" and frame.anchor==backdrop then
                allocated=allocated+1
                if frame.visible then shown=shown+1 end
                assert(frame.statusTexture.path==fill.texturePath)
            end
        end
        assert(allocated<=1, "Crescent allocated duplicate native bars")
        assert(shown==(mode=="native" and 1 or 0))
        assert(fill.visible==(mode=="custom"))
        assert(backdrop.visible==(mode=="custom"))
    end
end
verifyCrescents({"custom","custom","custom","custom"})
verifyCrescents({"native","native","native","native"})
verifyCrescents({"custom","native","custom","native"})
verifyCrescents({"native","custom","native","custom"})
verifyCrescents({"native","native","absent","absent"})
verifyCrescents({"custom","custom","custom","absent"})
verifyCrescents({"native","native","native","native"})
verifyCrescents({"custom","custom","custom","custom"})
print("One fill per available resource on both sides through repeated rendering changes.")
