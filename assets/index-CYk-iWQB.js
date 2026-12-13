var Y=Object.defineProperty;var $=(s,t,e)=>t in s?Y(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var z=(s,t,e)=>$(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))n(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const l of i.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function e(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(o){if(o.ep)return;o.ep=!0;const i=e(o);fetch(o.href,i)}})();const K={Idle:"SELECT",DraggingOut:"LOADING",Ready:"READY",Expanding:"DECODE",Showcase:"PLAY",Stopping:"PAUSE",Stopped:"PAUSE",Returning:"RETURN"},E=s=>Math.max(0,Math.min(1,s)),k=s=>E(s)**2*(3-2*E(s)),O=(s,t,e)=>k((e-s)/(t-s));class Q{constructor(t){this.count=t,this.now=0,this.reset()}reset(){Object.assign(this,{state:"Idle",id:0,old:0,direction:1,flipStart:-1/0,burst:-100,pull:0,zoom:1,speed:0,spin:0,orbit:0,memory:0,rear:0,opacity:0,revealStart:null,artworkFadeStart:null,playedId:-1})}get playing(){return this.state==="Expanding"||this.state==="Showcase"}get flip(){return E(this.now-this.flipStart)}get displayId(){return this.flip<.5?this.old:this.id}get titleOpacity(){return k(Math.abs(this.flip*2-1))}act(t){const e=this.state;if(t==="CENTER")return this.act(e==="Idle"?"UP":e==="Showcase"?"FIST":"OPEN");if(t==="RESET")this.reset();else if(["LEFT","RIGHT"].includes(t)&&this.flip>=1)this.old=this.id,this.direction=t==="RIGHT"?1:-1,this.id=(this.id+this.direction+this.count)%this.count,this.flipStart=this.now;else if(t==="UP"&&e==="Idle")this.state="DraggingOut";else if(t==="OPEN"&&["Ready","Stopped"].includes(e))this.state="Expanding",this.burst=this.now;else if(t==="FIST"&&e==="Showcase")this.state="Stopping",this.burst=this.now;else if(t==="DOWN"&&["Ready","Stopped","Showcase"].includes(e))this.state="Returning";else return!1;return!0}tick(t,e){this.now=t;const n=this.state,o=this.playing,i=["Idle","Returning"].includes(n)?0:1;this.pull+=(i-this.pull)*e*5,this.zoom+=((o?1.65:1)-this.zoom)*e*4.5,this.speed+=((o?.9:0)-this.speed)*e*4,this.spin+=this.speed*e,this.orbit+=e*(n==="Idle"?.18:.06),n==="DraggingOut"&&this.pull>.99&&(this.state="Ready"),n==="Expanding"&&1.65-this.zoom<.015&&(this.state="Showcase"),n==="Stopping"&&this.zoom-1<.01&&this.speed<.015&&(this.state="Stopped"),n==="Returning"&&this.pull<.005&&this.zoom-1<.01&&Object.assign(this,{state:"Idle",pull:0,zoom:1,spin:0,speed:0}),this.memory=this.state==="Idle"?0:this.memory+((o?1:0)-this.memory)*e*(o?1.8:.65),o?(this.revealStart??(this.revealStart=t),(this.artworkFadeStart===null||this.playedId!==this.id)&&(this.artworkFadeStart=t),this.playedId=this.id,t-this.revealStart>=.5&&(this.rear=E(this.rear+e/2.5)),this.opacity=E((t-this.artworkFadeStart-2)/2.5)):(this.revealStart=this.artworkFadeStart=null,this.rear=E(this.rear-e/2),this.opacity=E(this.opacity-e/2))}}const J=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
vec4 TDOutputSwizzle(vec4 rgba){return rgba;}
uniform vec4 uVideo;
uniform int uArtworkMask;
uniform float uAspect;
uniform float uVideoAspect;

uniform float uTime; uniform float uMemory; uniform vec4 uFX;
uniform vec4 uMotion;
uniform vec4 uControl;
// Slot order is uniform across the image and is sorted once by the renderer.
uniform int uDiscOrder[9];
out vec4 fragColor;

#define PI 3.14159265

float hash(vec2 p)
{
    return fract(sin(dot(p,vec2(127.1,311.7)))
    *43758.5453);
}

vec2 rot(vec2 p,float a)
{
    return mat2(cos(a),-sin(a),
                sin(a),cos(a))*p;
}


float inkTexture(vec2 p,float id)
{
    vec2 q = p*14.0;

    q.x += sin(q.y*0.8+id)*0.25;
    q.y += cos(q.x*0.7)*0.18;

    float h1 = sin(
        q.x*18.0+q.y*9.0
        +sin(q.y*3.0)*1.5);

    float h2 = sin(
        q.y*21.0-q.x*7.0);

    float ink = smoothstep(
        0.88,0.99,h1);

    ink += smoothstep(
        0.94,0.995,h2)*0.4;

    float region = smoothstep(
        -0.4,0.8,
        sin(q.x*1.4+id)
        *cos(q.y*1.7));

    return ink*region;
}

vec3 memoryTexture(vec2 p,float t,float id)
{
    vec2 q = p;

    q.x += sin(p.y*5.0+t*0.35)*0.12;
    q.y += cos(p.x*4.0-t*0.25)*0.08;

    float wave = sin(
        q.x*12.0+q.y*7.0+id);

    float flow = cos(
        q.y*14.0-q.x*5.0+t*0.4);

    vec3 col = 0.55+0.35*cos(
        wave+flow+id*0.7
        +vec3(0.0,2.1,4.2));

    float ink = inkTexture(q*0.4,id);

    col *= 1.0-ink*0.45;

    return col;
}


vec4 artwork(vec2 uv,float id)
{
    uv = clamp(uv,vec2(0.0),vec2(1.0));
    float index = mod(floor(id+0.5),float(textureSize(artworkInput,0).z));
    if((uArtworkMask & (1 << int(index))) == 0) return vec4(memoryTexture((uv-0.5)*0.6,0.0,id),1.0);
    return texture(artworkInput,vec3(uv,index));
}

vec3 disc(vec2 p,float id,float t,vec3 bg,float pixelDistance)
{
    float r = length(p);
    const float R = 0.235;
    if (r > 0.42) return bg;
    vec3 halo = exp(-abs(r-R)*85.0)*vec3(0.13,0.065,0.11);
    if (r >= R) return bg + halo;
    vec2 fixedP = p;
    p = rot(p,t+id*0.7854);
    float a = atan(p.y,p.x);
    float ed = max(0.0,pixelDistance);
    float edgeSoft = ed < 1.0 ? mix(0.002,0.009,ed) : (ed < 2.0 ? mix(0.009,0.019,ed-1.0) : mix(0.019,0.032,clamp(ed-2.0,0.0,1.0)));
    float mask =
        (1.0-smoothstep(R-edgeSoft,R,r))
        *smoothstep(0.026,0.029,r);

    vec3 rainbow = 0.62+0.23*cos(
        a*2.0+r*22.0+id*0.65
        +vec3(0.0,2.1,4.2));

    vec3 pastel = mix(
        vec3(0.70,0.57,0.65),
        rainbow,0.48);

    float grooves = sin(r*1700.0)*0.025;

    float shine = pow(
        abs(sin(a+t*0.15)),32.0);

    float pattern =
        sin(p.x*75.0+sin(p.y*35.0)*2.0)
        *sin(p.y*65.0);

    vec3 col = pastel
        +grooves
        +pattern*0.035
        +shine*vec3(0.42,0.32,0.24);

    float ink = inkTexture(p,id);
    col *= 1.0-ink*0.35;

    float paper = hash(floor(p*900.0));
    col += (paper-0.5)*0.065;

    vec2 artUV = p/(2.0*R);
    artUV.x *= 2979.0/3370.0;
    artUV += 0.5;

    vec2 sampleUV = artUV;
    if(abs(pixelDistance) > 0.0001)
    {
        float pd = max(0.0,pixelDistance);
        float grid = pd < 1.0 ? mix(96.0,64.0,smoothstep(0.0,1.0,pd)) : (pd < 2.0 ? mix(64.0,24.0,smoothstep(1.0,2.0,pd)) : mix(24.0,10.0,smoothstep(2.0,3.0,pd)));
        float decode = clamp(pixelDistance+2.0,0.0,1.0);
        if(pixelDistance < 0.0) grid = mix(96.0,160.0,smoothstep(0.0,0.3,decode));
        vec2 gridP = (floor(fixedP/(2.0*R)*grid)+0.5)/grid*(2.0*R);
        vec2 rotatedP = rot(gridP,t+id*0.7854);
        vec2 pixelUV = rotatedP/(2.0*R);
        pixelUV.x *= 2979.0/3370.0;
        pixelUV += 0.5;
        float preserveHub = 1.0-smoothstep(0.045,0.075,r);
        sampleUV = pixelUV;
        float hubR = length(gridP);
        if(pixelDistance < 0.0) hubR = mix(hubR,r,smoothstep(0.3,0.95,decode));
        mask = (1.0-smoothstep(R-edgeSoft,R,r))*smoothstep(0.026,0.029,hubR);
        if(pixelDistance < 0.0) sampleUV = mix(sampleUV,artUV,smoothstep(0.3,0.95,decode));
    }
    vec4 painting = artwork(sampleUV,id);

    col = mix(painting.rgb,col,0.14);
    col += shine*vec3(0.16,0.13,0.10);

    bg += halo;

    return mix(bg,col,mask*painting.a);
}

void main()
{
    float t = uTime;

    vec2 p = vUV.st-0.5;
    p.x *= uAspect;

    vec3 color = mix(
        vec3(0.09,0.065,0.13),
        vec3(0.29,0.19,0.27),
        exp(-length(p)*2.8));

    
    // Flowing childhood memory background

    float memory = clamp(uMemory,0.0,1.0);

    vec2 mq = p;

    mq.x += sin(p.y*3.0+t*0.2)*0.15;
    mq.y += cos(p.x*4.0+t*0.16)*0.08;

    vec3 oldMemories = memoryTexture(
        mq,t,uControl.x);

    vec2 memoryUV = mq;
    memoryUV.y *= 3370.0/2979.0;
    memoryUV = memoryUV/1.77778+0.5;

    vec4 memories = artwork(
        memoryUV,uControl.x);

    float dissolve = smoothstep(
        0.0,0.65,
        memory
        +sin(p.x*7.0+p.y*4.0+t*0.3)*0.18
        -0.2);

    float softEdge = exp(
        -length(p)*1.6);

    color = mix(
        color,
        memories.rgb*0.85,
        memory*dissolve*softEdge*0.7*memories.a);

    // DYNAMIC MEMORY VIDEO
    vec2 cover = min(vec2(1.0),vec2(uAspect/uVideoAspect,uVideoAspect/uAspect));
    vec3 videoColor = texture(videoInput,(vUV.st-0.5)*cover+0.5).rgb;
    float videoFade = smoothstep(0.0,1.0,uVideo.x);
    color = mix(color,videoColor*0.65,videoFade*clamp(uVideo.y,0.0,1.0));

    // Dreamy optical bloom

    for(int j=0;j<7;j++)
    {
        float f = float(j);

        vec2 center = vec2(
            sin(f*2.7+t*0.09)*0.85,
            cos(f*3.2+t*0.07)*0.45);

        float r = length(p-center);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        float glow = exp(-r*r*22.0);
        float core = exp(-r*r*160.0);

        color += tint*
            (glow*0.12+core*0.10)
            *(0.4+memory*0.6);
    }

// Soft moving bokeh
    for(int i=0;i<12;i++)
    {
        float f = float(i);

        vec2 center = vec2(
            sin(f*2.4+t*0.08)*0.85,
            cos(f*3.1+t*0.06)*0.48);

        float r = length(p-center);
        float glow = exp(-r*r*65.0);

        vec3 tint = 0.65+0.3*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint*glow*0.085;
    }


    vec2 originalP = p;
    p = p * mix(0.65,0.89,smoothstep(1.0,1.65,uMotion.y)) / 0.59;
    float pull = uMotion.x;
    float zoom = uMotion.y;
    float spin = uMotion.z;
    float orbit = uMotion.w;
    float selected = uControl.x;

    float hover = sin(t*1.4)*0.018;
    float progress = clamp(uControl.y,0.0,1.0);
    float eased = progress*progress*(3.0-2.0*progress);
    float shift = uControl.w*(1.0-eased);
    float decodeProgress = clamp(pull*0.3+clamp((zoom-1.0)/0.65,0.0,1.0)*0.7,0.0,1.0);
    for(int i=0;i<9;i++)
    {
        int slot = uDiscOrder[i];
        float k=float(slot-4);
        float x=k+shift;
        float d=abs(x);
        if (d >= 2.85) continue;
        float id=mod(selected+k,float(textureSize(artworkInput,0).z));
        float focus=1.0-smoothstep(0.0,1.0,d);
        float phase=x*1.7;
        float scale=max(0.35,1.0-d*0.12);
        vec2 center=vec2(x*0.35,0.14-d*0.015+hover);
        center.y+=sin(t*1.1+phase)*0.026*(1.0-focus);
        center.x+=sin(t*0.65+phase)*0.008*(1.0-focus);
        scale*=1.0+sin(t*0.85+phase)*0.018*(1.0-focus);
        center.x+=sign(x)*pull*0.035*(1.0-focus);
        center.y-=pull*0.20*(1.0-focus);
        center.y-=hover*pull*focus;
        center.y+=0.045*pull*focus*(1.0-smoothstep(1.0,1.55,zoom));
        center.y-=0.085*smoothstep(1.0,1.65,zoom)*focus;
        scale=mix(scale*(1.0-pull*0.30),zoom*(1.0+pull*0.12),focus);
        float rearFade = smoothstep(0.0,1.0,clamp(uFX.w,0.0,1.0));
        float rearWeight = 1.0-focus;
        float rearOpacity = mix(1.0,0.00,rearFade*rearWeight);
        center.y -= 1.50*rearFade*rearWeight;
        vec2 fp=(p-center)/scale;
        fp.x/=max(0.8,1.0-d*0.02*(1.0-focus));
        float foldWeight = (abs(k) < 0.1 || abs(k+uControl.w) < 0.1) ? 1.0 : 0.0;
        float flipAngle = eased * PI;
        float fold = mix(1.0,max(0.035,abs(cos(flipAngle))),foldWeight);
        fp.y -= fp.x*sin(flipAngle)*0.12*uControl.w*foldWeight;
        fp.x /= fold;
        float idleSpin = sin(t*0.35+id*1.7)*0.12;
        float angle = idleSpin+spin*pull*focus;
        vec3 before=color;
        float pixelLevel=d<0.001 ? -2.0+decodeProgress : d;
        vec3 rendered=disc(fp,id,angle,color,pixelLevel);
        float visibility=1.0-smoothstep(2.0,2.85,d);
        float discFade = smoothstep(0.0,1.0,clamp(uVideo.w,0.0,1.0));
        float discOpacity = mix(1.0,clamp(uVideo.z,0.0,1.0),discFade*focus);
        color=mix(before,rendered,visibility*discOpacity*rearOpacity);
        if (focus > 0.0 && rearOpacity > 0.0) {
            float edgeDist=abs(length(fp)-0.235);
            float rim=exp(-edgeDist*420.0)*(1.0+2.3*(1.0-fold));
            float bloom=exp(-edgeDist*48.0);
            float pulse=0.88+0.12*sin(t*2.0);
            color+=vec3(1.0,0.82,0.48)*(rim*0.65+bloom*0.22)*(0.45+pull*0.55)*pulse*focus*rearOpacity;
        }
    }

    float calmPlay = smoothstep(0.35,0.95,memory);
    vec2 starCenter = mix(vec2(0.0,0.14+hover),vec2(0.0,0.14),pull);
 for(int j=0;j<24;j++){
 float f=float(j);
 float life=fract(t*(0.12+hash(vec2(f,8.0))*0.09)+f*0.618);
 float a=f*2.399;
 float radius=0.235*zoom*(1.0+pull*0.12);
 vec2 pos=starCenter+vec2(cos(a),sin(a))*radius;
 pos.x+=sin(life*4.0+f)*0.025;
 pos.y-=life*0.40;
 vec2 q=floor((p-pos)*180.0+0.5);
 float size=1.0+floor(hash(vec2(f,3.0))*2.0);
 float crossShape=max(step(abs(q.x),size*0.5)*step(abs(q.y),size*2.0),step(abs(q.y),size*0.5)*step(abs(q.x),size*2.0));
 float dotShape=step(max(abs(q.x),abs(q.y)),size*0.5);
 float star=mix(dotShape,crossShape,step(0.65,hash(vec2(f,6.0))));
 float fade=sin(life*PI)*(0.18+pull*0.82);
 color+=vec3(1.0,0.83,0.53)*star*fade*0.85*mix(1.0,0.55,calmPlay)*mix(1.0,step(f,9.0),calmPlay);
 }
// Orbiting fine sparkles
    for(int i=0;i<48;i++)
    {
        float f = float(i);
        float a = f*2.399+t*0.28;

        float radius =
            0.30+hash(vec2(f,2.0))*0.16;

        vec2 center = vec2(
            cos(a)*radius,
            sin(a)*radius*0.8);

        vec2 offset = p-center;
        float r2 = dot(offset,offset);
        // Below this cutoff the total halo is under 1e-9 on an 8-bit target.
        if (r2 > 0.003) continue;

        float sparkle =
            exp(-r2*180000.0);

        float glow =
            exp(-r2*6500.0);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        float pulse =
            0.5+0.5*sin(t*1.8+f);

        color += tint*
            (sparkle*0.8+glow*0.12)
            *pulse*mix(1.0,0.65,calmPlay)*mix(1.0,step(f,23.0),calmPlay);
    }

    
    // DREAM PARTICLE SYSTEM

    vec2 fxCenter = vec2(0.0,0.17);

    float age = uFX.x;
    float activity = clamp(uFX.y,0.0,1.0);
    float motion = clamp(uFX.z,0.0,1.0);

    // Candy fireworks
    if(age >= 0.0 && age < 2.2)
    {
        for(int j=0;j<72;j++)
        {
            float f = float(j);
            float a = f*2.39996;

            float speed = 0.12
                + hash(vec2(f,7.0))*0.32;

            float distance = 0.08
                + speed*(1.0-exp(-age*2.0));

            vec2 center = fxCenter
                + vec2(cos(a),sin(a))*distance;

            center.y -= age*age*0.025;

            float r = length(p-center);

            vec3 candy = 0.68+0.32*cos(
                f*0.9+vec3(0.0,2.1,4.2));

            float fade = pow(
                max(0.0,1.0-age/2.2),1.5);

            float core = exp(-r*r*160000.0);
            float glow = exp(-r*r*4500.0);

            color += candy
                *(core*1.7+glow*0.23)*fade;
        }
    }

    // Iridescent floating bubbles
    if(activity > 0.01)
    {
        for(int j=0;j<24;j++)
        {
            float f = float(j);
            float life = fract(t*0.23+f*0.137);

            float a = f*2.399+t*0.22;
            float distance = 0.16+life*0.45;

            vec2 center = fxCenter
                + vec2(cos(a),sin(a))*distance;

            center.y += life*0.10;

            float size = (0.009
                +hash(vec2(f,4.0))*0.025)
                *(1.0-life*0.7);

            float bubbleGrid = 90.0;
            vec2 pixelP = (floor(p*bubbleGrid)+0.5)/bubbleGrid;
            vec2 q = pixelP-center;
            float r = length(q);

            float edge = exp(
                -pow((r-size)*180.0,2.0));

            vec3 rainbow = 0.65+0.35*cos(
                atan(q.y,q.x)*2.0+t+f
                +vec3(0.0,2.1,4.2));

            float fade = sin(life*PI);

            float highlight = exp(
                -length(q-vec2(-size*0.4,
                size*0.5))*120.0);

            color += (rainbow*edge*0.7
                +highlight*0.8)
                *fade*activity*mix(1.0,0.5,calmPlay)*mix(1.0,step(f,11.0),calmPlay);
        }
    }

    // Moving memory dust has exactly zero weight at either motion endpoint.
    if (motion > 0.0 && motion < 1.0)
    for(int j=0;j<32;j++)
    {
        float f = float(j);
        float life = fract(t*0.6+f*0.17);

        float a = f*2.399+t*0.4;
        float distance = 0.08+life*0.25;

        vec2 center = vec2(
            cos(a)*distance,
            -0.16+motion*0.33
            +sin(a)*distance*0.6);

        float r = length(p-center);

        vec3 tint = 0.7+0.3*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint
            *exp(-r*r*90000.0)
            *sin(life*PI)*0.8
            *4.0*motion*(1.0-motion);
    }

p = originalP;
    // Film grain
    float grain = hash(
        gl_FragCoord.xy+floor(t*24.0))
        -0.5;

    color += grain*0.085;

    // Film light leak
    color += vec3(0.20,0.065,0.035)
        *exp(-pow((p.x+0.85)*3.0,2.0));

    // Vignette
    color *= 1.0-smoothstep(
        0.25,1.1,length(p))*0.45;

    fragColor = TDOutputSwizzle(
        vec4(color,1.0));
}
`,Z=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
vec4 TDOutputSwizzle(vec4 rgba){return rgba;}
uniform vec4 uVideo;
uniform int uArtworkMask;
uniform float uAspect;
uniform float uVideoAspect;

uniform float uTime; uniform float uMemory; uniform vec4 uFX;
uniform vec4 uMotion;
uniform vec4 uControl;
// Slot order is uniform across the image and is sorted once by the renderer.
uniform int uDiscOrder[9];
out vec4 fragColor;

#define PI 3.14159265

float hash(vec2 p)
{
    return fract(sin(dot(p,vec2(127.1,311.7)))
    *43758.5453);
}

vec2 rot(vec2 p,float a)
{
    return mat2(cos(a),-sin(a),
                sin(a),cos(a))*p;
}


float inkTexture(vec2 p,float id)
{
    vec2 q = p*14.0;

    q.x += sin(q.y*0.8+id)*0.25;
    q.y += cos(q.x*0.7)*0.18;

    float h1 = sin(
        q.x*18.0+q.y*9.0
        +sin(q.y*3.0)*1.5);

    float h2 = sin(
        q.y*21.0-q.x*7.0);

    float ink = smoothstep(
        0.88,0.99,h1);

    ink += smoothstep(
        0.94,0.995,h2)*0.4;

    float region = smoothstep(
        -0.4,0.8,
        sin(q.x*1.4+id)
        *cos(q.y*1.7));

    return ink*region;
}

vec3 memoryTexture(vec2 p,float t,float id)
{
    vec2 q = p;

    q.x += sin(p.y*5.0+t*0.35)*0.12;
    q.y += cos(p.x*4.0-t*0.25)*0.08;

    float wave = sin(
        q.x*12.0+q.y*7.0+id);

    float flow = cos(
        q.y*14.0-q.x*5.0+t*0.4);

    vec3 col = 0.55+0.35*cos(
        wave+flow+id*0.7
        +vec3(0.0,2.1,4.2));

    float ink = inkTexture(q*0.4,id);

    col *= 1.0-ink*0.45;

    return col;
}


vec4 artwork(vec2 uv,float id)
{
    uv = clamp(uv,vec2(0.0),vec2(1.0));
    float index = mod(floor(id+0.5),float(textureSize(artworkInput,0).z));
    if((uArtworkMask & (1 << int(index))) == 0) return vec4(memoryTexture((uv-0.5)*0.6,0.0,id),1.0);
    return texture(artworkInput,vec3(uv,index));
}

vec3 disc(vec2 p,float id,float t,vec3 bg,float pixelDistance)
{
    float r = length(p);
    const float R = 0.235;
    if (r > 0.42) return bg;
    vec3 halo = exp(-abs(r-R)*85.0)*vec3(0.13,0.065,0.11);
    if (r >= R) return bg + halo;
    vec2 fixedP = p;
    p = rot(p,t+id*0.7854);
    float a = atan(p.y,p.x);
    float ed = max(0.0,pixelDistance);
    float edgeSoft = ed < 1.0 ? mix(0.002,0.009,ed) : (ed < 2.0 ? mix(0.009,0.019,ed-1.0) : mix(0.019,0.032,clamp(ed-2.0,0.0,1.0)));
    float mask =
        (1.0-smoothstep(R-edgeSoft,R,r))
        *smoothstep(0.026,0.029,r);

    vec3 rainbow = 0.62+0.23*cos(
        a*2.0+r*22.0+id*0.65
        +vec3(0.0,2.1,4.2));

    vec3 pastel = mix(
        vec3(0.70,0.57,0.65),
        rainbow,0.48);

    float grooves = sin(r*1700.0)*0.025;

    float shine = pow(
        abs(sin(a+t*0.15)),32.0);

    float pattern =
        sin(p.x*75.0+sin(p.y*35.0)*2.0)
        *sin(p.y*65.0);

    vec3 col = pastel
        +grooves
        +pattern*0.035
        +shine*vec3(0.42,0.32,0.24);

    float ink = inkTexture(p,id);
    col *= 1.0-ink*0.35;

    float paper = hash(floor(p*900.0));
    col += (paper-0.5)*0.065;

    vec2 artUV = p/(2.0*R);
    artUV.x *= 2979.0/3370.0;
    artUV += 0.5;

    vec2 sampleUV = artUV;
    if(abs(pixelDistance) > 0.0001)
    {
        float pd = max(0.0,pixelDistance);
        float grid = pd < 1.0 ? mix(96.0,64.0,smoothstep(0.0,1.0,pd)) : (pd < 2.0 ? mix(64.0,24.0,smoothstep(1.0,2.0,pd)) : mix(24.0,10.0,smoothstep(2.0,3.0,pd)));
        float decode = clamp(pixelDistance+2.0,0.0,1.0);
        if(pixelDistance < 0.0) grid = mix(96.0,160.0,smoothstep(0.0,0.3,decode));
        vec2 gridP = (floor(fixedP/(2.0*R)*grid)+0.5)/grid*(2.0*R);
        vec2 rotatedP = rot(gridP,t+id*0.7854);
        vec2 pixelUV = rotatedP/(2.0*R);
        pixelUV.x *= 2979.0/3370.0;
        pixelUV += 0.5;
        float preserveHub = 1.0-smoothstep(0.045,0.075,r);
        sampleUV = pixelUV;
        float hubR = length(gridP);
        if(pixelDistance < 0.0) hubR = mix(hubR,r,smoothstep(0.3,0.95,decode));
        mask = (1.0-smoothstep(R-edgeSoft,R,r))*smoothstep(0.026,0.029,hubR);
        if(pixelDistance < 0.0) sampleUV = mix(sampleUV,artUV,smoothstep(0.3,0.95,decode));
    }
    vec4 painting = artwork(sampleUV,id);

    col = mix(painting.rgb,col,0.14);
    col += shine*vec3(0.16,0.13,0.10);

    bg += halo;

    return mix(bg,col,mask*painting.a);
}

void main()
{
    float t = uTime;

    vec2 p = vUV.st-0.5;
    p.x *= uAspect;

    vec3 color = mix(
        vec3(0.09,0.065,0.13),
        vec3(0.29,0.19,0.27),
        exp(-length(p)*2.8));

    
    // Flowing childhood memory background

    float memory = clamp(uMemory,0.0,1.0);

    vec2 mq = p;

    mq.x += sin(p.y*3.0+t*0.2)*0.15;
    mq.y += cos(p.x*4.0+t*0.16)*0.08;

    vec3 oldMemories = memoryTexture(
        mq,t,uControl.x);

    vec2 memoryUV = mq;
    memoryUV.y *= 3370.0/2979.0;
    memoryUV = memoryUV/1.77778+0.5;

    vec4 memories = artwork(
        memoryUV,uControl.x);

    float dissolve = smoothstep(
        0.0,0.65,
        memory
        +sin(p.x*7.0+p.y*4.0+t*0.3)*0.18
        -0.2);

    float softEdge = exp(
        -length(p)*1.6);

    color = mix(
        color,
        memories.rgb*0.85,
        memory*dissolve*softEdge*0.7*memories.a);

    // DYNAMIC MEMORY VIDEO
    vec2 cover = min(vec2(1.0),vec2(uAspect/uVideoAspect,uVideoAspect/uAspect));
    vec3 videoColor = texture(videoInput,(vUV.st-0.5)*cover+0.5).rgb;
    float videoFade = smoothstep(0.0,1.0,uVideo.x);
    color = mix(color,videoColor*0.65,videoFade*clamp(uVideo.y,0.0,1.0));

    // Dreamy optical bloom

    for(int j=0;j<7;j++)
    {
        float f = float(j);

        vec2 center = vec2(
            sin(f*2.7+t*0.09)*0.85,
            cos(f*3.2+t*0.07)*0.45);

        float r = length(p-center);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        float glow = exp(-r*r*22.0);
        float core = exp(-r*r*160.0);

        color += tint*
            (glow*0.12+core*0.10)
            *(0.4+memory*0.6);
    }

// Soft moving bokeh
    for(int i=0;i<12;i++)
    {
        float f = float(i);

        vec2 center = vec2(
            sin(f*2.4+t*0.08)*0.85,
            cos(f*3.1+t*0.06)*0.48);

        float r = length(p-center);
        float glow = exp(-r*r*65.0);

        vec3 tint = 0.65+0.3*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint*glow*0.085;
    }


    vec2 originalP = p;
    p = (p - vec2(0.0, 0.00)) / 0.85;
    float pull = uMotion.x;
    float zoom = uMotion.y;
    float spin = uMotion.z;
    float orbit = uMotion.w;
    float selected = uControl.x;

    float hover = sin(t*1.4)*0.018;
    float progress = clamp(uControl.y,0.0,1.0);
    float eased = progress*progress*(3.0-2.0*progress);
    float shift = uControl.w*(1.0-eased);
    float decodeProgress = clamp(pull*0.3+clamp((zoom-1.0)/0.65,0.0,1.0)*0.7,0.0,1.0);
    float playLayout43=smoothstep(1.0,1.65,zoom);
    for(int i=0;i<9;i++)
    {
        int slot = uDiscOrder[i];
        float k=float(slot-4);
        float x=k+shift;
        float d=abs(x);
        if (d >= 2.8) continue;
        float id=mod(selected+k,float(textureSize(artworkInput,0).z));
        float focus=1.0-smoothstep(0.0,1.0,d);
        float phase=x*1.7;
        float scale=max(0.35,1.0-d*0.16);
        vec2 center=vec2(x*0.25,0.08-d*0.015+hover);
        center.y+=sin(t*1.1+phase)*0.026*(1.0-focus);
        center.x+=sin(t*0.65+phase)*0.008*(1.0-focus);
        scale*=1.0+sin(t*0.85+phase)*0.018*(1.0-focus);
        center.x+=sign(x)*pull*0.035*(1.0-focus);
        center.y-=pull*0.20*(1.0-focus);
        center.y-=hover*pull*focus;
        center.y+=0.045*pull*focus*(1.0-smoothstep(1.0,1.55,zoom));
        scale=mix(scale*(1.0-pull*0.30),zoom*(1.0+pull*0.12),focus);
        scale*=1.0-0.15*playLayout43*focus;
        center.y-=0.10*playLayout43*focus;
        center.y+=0.06*playLayout43;
        float rearFade = smoothstep(0.0,1.0,clamp(uFX.w,0.0,1.0));
        float rearWeight = 1.0-focus;
        float rearOpacity = mix(1.0,0.00,rearFade*rearWeight);
        center.y -= 1.50*rearFade*rearWeight;
        vec2 fp=(p-center)/scale;
        fp.x/=max(0.8,1.0-d*0.02*(1.0-focus));
        float foldWeight = (abs(k) < 0.1 || abs(k+uControl.w) < 0.1) ? 1.0 : 0.0;
        float flipAngle = eased * PI;
        float fold = mix(1.0,max(0.035,abs(cos(flipAngle))),foldWeight);
        fp.y -= fp.x*sin(flipAngle)*0.12*uControl.w*foldWeight;
        fp.x /= fold;
        float idleSpin = sin(t*0.35+id*1.7)*0.12;
        float angle = idleSpin+spin*pull*focus;
        vec3 before=color;
        float pixelLevel=d<0.001 ? -2.0+decodeProgress : d;
        vec3 rendered=disc(fp,id,angle,color,pixelLevel);
        float visibility=1.0-smoothstep(2.0,2.8,d);
        float discFade = smoothstep(0.0,1.0,clamp(uVideo.w,0.0,1.0));
        float discOpacity = mix(1.0,clamp(uVideo.z,0.0,1.0),discFade*focus);
        color=mix(before,rendered,visibility*discOpacity*rearOpacity);
        if (focus > 0.0 && rearOpacity > 0.0) {
            float edgeDist=abs(length(fp)-0.235);
            float rim=exp(-edgeDist*420.0)*(1.0+2.3*(1.0-fold));
            float bloom=exp(-edgeDist*48.0);
            float pulse=0.88+0.12*sin(t*2.0);
            color+=vec3(1.0,0.82,0.48)*(rim*0.65+bloom*0.22)*(0.45+pull*0.55)*pulse*focus*rearOpacity;
        }
    }

    float calmPlay = smoothstep(0.35,0.95,memory);
    vec2 starCenter = mix(vec2(0.0,0.08+hover),vec2(0.0,0.08),pull);
 starCenter.y-=0.04*playLayout43;
 for(int j=0;j<24;j++){
 float f=float(j);
 float life=fract(t*(0.12+hash(vec2(f,8.0))*0.09)+f*0.618);
 float a=f*2.399;
 float radius=0.235*zoom*(1.0+pull*0.12)*(1.0-0.15*playLayout43);
 vec2 pos=starCenter+vec2(cos(a),sin(a))*radius;
 pos.x+=sin(life*4.0+f)*0.025;
 pos.y-=life*0.40;
 vec2 q=floor((p-pos)*mix(180.0,235.0,calmPlay)+0.5);
 float size=1.0+floor(hash(vec2(f,3.0))*2.0);
 float crossShape=max(step(abs(q.x),size*0.5)*step(abs(q.y),size*2.0),step(abs(q.y),size*0.5)*step(abs(q.x),size*2.0));
 float dotShape=step(max(abs(q.x),abs(q.y)),size*0.5);
 float star=mix(dotShape,crossShape,step(0.65,hash(vec2(f,6.0))));
 float fade=sin(life*PI)*(0.18+pull*0.82);
 color+=vec3(1.0,0.83,0.53)*star*fade*0.85*mix(1.0,0.55,calmPlay)*mix(1.0,step(f,9.0),calmPlay);
 }
// Orbiting fine sparkles
    for(int i=0;i<48;i++)
    {
        float f = float(i);
        float a = f*2.399+t*0.28;

        float radius =
            0.30+hash(vec2(f,2.0))*0.16;

        vec2 center = vec2(
            cos(a)*radius,
            sin(a)*radius*0.8);

        vec2 offset = p-center;
        float r2 = dot(offset,offset);
        // Below this cutoff the total halo is under 1e-9 on an 8-bit target.
        if (r2 > 0.003) continue;

        float sparkle =
            exp(-r2*180000.0);

        float glow =
            exp(-r2*6500.0);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        float pulse =
            0.5+0.5*sin(t*1.8+f);

        color += tint*
            (sparkle*0.8+glow*0.12)
            *pulse*mix(1.0,0.65,calmPlay)*mix(1.0,step(f,23.0),calmPlay);
    }

    
    // DREAM PARTICLE SYSTEM

    vec2 fxCenter = vec2(0.0,0.11-0.04*playLayout43);

    float age = uFX.x;
    float activity = clamp(uFX.y,0.0,1.0);
    float motion = clamp(uFX.z,0.0,1.0);

    // Candy fireworks
    if(age >= 0.0 && age < 2.2)
    {
        for(int j=0;j<72;j++)
        {
            float f = float(j);
            float a = f*2.39996;

            float speed = 0.12
                + hash(vec2(f,7.0))*0.32;

            float distance = 0.08
                + speed*(1.0-exp(-age*2.0));

            vec2 center = fxCenter
                + vec2(cos(a),sin(a))*distance;

            center.y -= age*age*0.025;

            float r = length(p-center);

            vec3 candy = 0.68+0.32*cos(
                f*0.9+vec3(0.0,2.1,4.2));

            float fade = pow(
                max(0.0,1.0-age/2.2),1.5);

            float core = exp(-r*r*160000.0);
            float glow = exp(-r*r*4500.0);

            color += candy
                *(core*1.7+glow*0.23)*fade;
        }
    }

    // Iridescent floating bubbles
    if(activity > 0.01)
    {
        for(int j=0;j<24;j++)
        {
            float f = float(j);
            float life = fract(t*0.23+f*0.137);

            float a = f*2.399+t*0.22;
            float distance = 0.16+life*0.45;

            vec2 center = fxCenter
                + vec2(cos(a),sin(a))*distance;

            center.y += life*0.10;

            float size = (0.009
                +hash(vec2(f,4.0))*0.025)
                *(1.0-life*0.7)*mix(1.0,0.72,calmPlay);

            float bubbleGrid = mix(90.0,125.0,calmPlay);
            vec2 pixelP = (floor(p*bubbleGrid)+0.5)/bubbleGrid;
            vec2 q = pixelP-center;
            float r = length(q);

            float edge = exp(
                -pow((r-size)*180.0,2.0));

            vec3 rainbow = 0.65+0.35*cos(
                atan(q.y,q.x)*2.0+t+f
                +vec3(0.0,2.1,4.2));

            float fade = sin(life*PI);

            float highlight = exp(
                -length(q-vec2(-size*0.4,
                size*0.5))*120.0);

            color += (rainbow*edge*0.7
                +highlight*0.8)
                *fade*activity*mix(1.0,0.55,calmPlay)*mix(1.0,step(f,7.0),calmPlay);
        }
    }

    // Moving memory dust has exactly zero weight at either motion endpoint.
    if (motion > 0.0 && motion < 1.0)
    for(int j=0;j<32;j++)
    {
        float f = float(j);
        float life = fract(t*0.6+f*0.17);

        float a = f*2.399+t*0.4;
        float distance = 0.08+life*0.25;

        vec2 center = vec2(
            cos(a)*distance,
            -0.16+motion*0.33
            +sin(a)*distance*0.6);

        float r = length(p-center);

        vec3 tint = 0.7+0.3*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint
            *exp(-r*r*90000.0)
            *sin(life*PI)*0.8
            *4.0*motion*(1.0-motion);
    }

p = originalP;
    // Film grain
    float grain = hash(
        gl_FragCoord.xy+floor(t*24.0))
        -0.5;

    color += grain*0.085;

    // Film light leak
    color += vec3(0.20,0.065,0.035)
        *exp(-pow((p.x+0.85)*3.0,2.0));

    // Vignette
    color *= 1.0-smoothstep(
        0.25,1.1,length(p))*0.45;

    float shade = (smoothstep(0.72,1.0,vUV.y)*0.3+(1.0-smoothstep(0.0,0.32,vUV.y))*0.4)*smoothstep(0.0,1.0,uMemory);
    color = mix(color,color*vec3(0.30,0.24,0.38),shade);
    fragColor = TDOutputSwizzle(
        vec4(color,1.0));
}
`,ee=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
vec4 TDOutputSwizzle(vec4 rgba){return rgba;}
uniform vec4 uFilter;
out vec4 fragColor;
float grainHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
    vec2 uv=vUV.st;
    vec2 px=1.0/vec2(textureSize(videoInput,0));
    vec3 raw=texture(videoInput,uv).rgb;
    vec3 soft=vec3(0.0);
    for(int x=-2;x<=2;x++){
        for(int y=-2;y<=2;y++){
            soft+=texture(videoInput,clamp(uv+vec2(x,y)*px*2.5,0.0,1.0)).rgb;
        }
    }
    soft/=25.0;
    vec3 col=mix(raw,soft,uFilter.y);
    float lum=dot(col,vec3(0.299,0.587,0.114));
    col=mix(vec3(lum),col,0.82);
    col=col*vec3(1.04,0.98,1.06);
    col=col*0.86+vec3(0.045,0.035,0.055);
    float glow=pow(max(lum,0.0),2.0);
    col+=soft*glow*0.18;
    float leak=exp(-pow((uv.x-0.08)*3.0,2.0));
    col+=vec3(0.15,0.065,0.025)*leak*uFilter.z;
    float grain=grainHash(gl_FragCoord.xy+floor(uFilter.x*24.0))-0.5;
    col+=grain*uFilter.w;
    fragColor=TDOutputSwizzle(vec4(clamp(col,0.0,1.0),1.0));
}
`,te=`#version 300 es
out vec3 vUV;
void main(){
  vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  vUV=vec3(q,0.0);
  gl_Position=vec4(q*2.0-1.0,0.0,1.0);
}`,F=s=>new URL("assets/"+s,document.baseURI).href;function U(s){return s?new Promise(t=>{const e=new Image;e.onload=()=>t(e),e.onerror=()=>t(null),e.src=F(s)}):Promise.resolve(null)}class L{constructor(t){const e=t.getContext("webgl2",{alpha:!1,antialias:!1,preserveDrawingBuffer:!1});if(!e)throw new Error("此浏览器需要 WebGL 2.0 来显示光盘。");this.gl=e,this.canvas=t,this.canvasSize=t.getBoundingClientRect(),this.resizeObserver=new ResizeObserver(([n])=>{this.canvasSize=n.contentRect}),this.resizeObserver.observe(t),this.programs={};for(const[n,o]of Object.entries({player:J,vcd:Z,filter:ee})){const i=e.createProgram(),l=[[e.VERTEX_SHADER,te],[e.FRAGMENT_SHADER,o]].map(([r,d])=>{const p=e.createShader(r);if(e.shaderSource(p,d),e.compileShader(p),!e.getShaderParameter(p,e.COMPILE_STATUS))throw new Error(n+": "+e.getShaderInfoLog(p));return e.attachShader(i,p),p});if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(i));for(const r of l)e.detachShader(i,r),e.deleteShader(r);this.programs[n]={program:i,uniforms:new Map}}this.artwork=this.texture(e.TEXTURE_2D_ARRAY,1),this.video=this.texture(e.TEXTURE_2D,0),this.filtered=this.texture(e.TEXTURE_2D,0),this.fbo=e.createFramebuffer(),this.artworkMask=0,this.quality=1,this.avgFrame=1/60,this.lastVideoTime=-1,this.lastMediaVersion=-1,this.discOrder=Int32Array.from({length:9},(n,o)=>o);for(const n of[this.video,this.filtered])e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))}texture(t,e){const n=this.gl,o=n.createTexture();n.activeTexture(n.TEXTURE0+e),n.bindTexture(t,o);for(const i of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(t,i,n.LINEAR);for(const i of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(t,i,n.CLAMP_TO_EDGE);return o}async loadArtwork(t){const e=this.gl,n=1221,o=1079,l=new OffscreenCanvas(n,o).getContext("2d",{willReadFrequently:!0});l.setTransform(1,0,0,-1,0,o);const r=await U(t.overlay);e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D_ARRAY,this.artwork),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA8,n,o,t.discs.length);const d=[];for(const[p,f]of t.discs.entries()){const h=await U(f.art);if(h){if(l.clearRect(0,0,n,o),l.drawImage(h,0,0,n,o),r){l.globalCompositeOperation="source-atop",l.globalAlpha=.45;const u=n/1.2,m=o/1.5933;l.drawImage(r,(n-u)/2,(o-m)/2,u,m),l.globalCompositeOperation="source-over",l.globalAlpha=1}e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D_ARRAY,this.artwork),e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,p,n,o,1,e.RGBA,e.UNSIGNED_BYTE,l.getImageData(0,0,n,o).data),this.artworkMask|=1<<p,d.push(f.id)}}return d}use(t){this.active=this.programs[t],this.gl.useProgram(this.active.program)}uniform(t,e,...n){const{uniforms:o,program:i}=this.active;o.has(t)||o.set(t,this.gl.getUniformLocation(i,t)),this.gl["uniform"+e](o.get(t),...n)}filterVideo(t,e){var d;const n=this.gl,o=t.video;if(o.readyState<2||o.seeking||!o.videoWidth||!o.videoHeight||o.paused&&!t.videoAlpha||o.currentTime===this.lastVideoTime&&t.videoVersion===this.lastMediaVersion)return;const i=(d=o.getVideoPlaybackQuality)==null?void 0:d.call(o).totalVideoFrames;if(t.videoVersion===this.lastMediaVersion&&i>0&&i===this.lastVideoFrames&&Math.abs(o.currentTime-this.lastVideoTime)<.12)return;n.activeTexture(n.TEXTURE0);const l=Math.min(960,o.videoWidth),r=Math.round(l*o.videoHeight/o.videoWidth);(l!==this.filterWidth||r!==this.filterHeight)&&(this.filterWidth=l,this.filterHeight=r,n.bindTexture(n.TEXTURE_2D,this.filtered),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,l,r,0,n.RGBA,n.UNSIGNED_BYTE,null)),n.bindTexture(n.TEXTURE_2D,this.video),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,o),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.bindFramebuffer(n.FRAMEBUFFER,this.fbo),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,this.filtered,0),n.viewport(0,0,l,r),this.use("filter"),this.uniform("videoInput","1i",0),this.uniform("uFilter","4f",e,.55,.35,.025),n.drawArrays(n.TRIANGLES,0,3),n.bindFramebuffer(n.FRAMEBUFFER,null),this.lastVideoTime=o.currentTime,this.lastMediaVersion=t.videoVersion,this.lastVideoFrames=i}render(t,e,n,o){const{gl:i,canvas:l}=this;this.avgFrame+=(o-this.avgFrame)*.025,this.avgFrame>.036?this.quality=Math.max(.48,this.quality-.004):this.avgFrame<.022&&(this.quality=Math.min(1,this.quality+.001));const r=Math.min(1.6,devicePixelRatio)*this.quality,{width:d,height:p}=this.canvasSize,f=Math.max(2,Math.round(d*r/4)*4),h=Math.max(2,Math.round(p*r/4)*4);(l.width!==f||l.height!==h)&&(l.width=f,l.height=h),i.viewport(0,0,f,h),this.use(t),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.filtered),this.uniform("videoInput","1i",0),this.uniform("artworkInput","1i",1),this.uniform("uArtworkMask","1i",this.artworkMask),this.uniform("uAspect","1f",d/Math.max(p,1)),this.uniform("uVideoAspect","1f",n.video.videoWidth/n.video.videoHeight||16/9),this.uniform("uTime","1f",e.now),this.uniform("uMemory","1f",e.memory),this.uniform("uMotion","4f",e.pull,e.zoom,e.spin,e.orbit),this.uniform("uControl","4f",e.id,e.flip,e.old,e.direction);const u=e.flip,m=e.direction*(1-u*u*(3-2*u));this.discOrder.sort((v,b)=>Math.abs(b-4+m)-Math.abs(v-4+m)||v-b),this.uniform("uDiscOrder[0]","1iv",this.discOrder),this.uniform("uFX","4f",e.now-e.burst,e.speed/.9,e.pull,e.rear),this.uniform("uVideo","4f",n.videoAlpha,.95,.4,e.opacity),i.drawArrays(i.TRIANGLES,0,3)}destroy(){this.resizeObserver.disconnect();const{gl:t}=this;for(const{program:e}of Object.values(this.programs))t.deleteProgram(e);for(const e of[this.video,this.filtered,this.artwork])t.deleteTexture(e);t.deleteFramebuffer(this.fbo)}}function _(s,t,e="none"){const n=new Audio;return n.loop=t,n.preload=e,s&&(n.src=F(s)),n}class ne{constructor(t,e){this.config=t,this.warn=e,this.video=document.createElement("video"),this.video.loop=this.video.muted=this.video.defaultMuted=this.video.playsInline=!0,this.video.preload="auto",this.videoAlpha=0,this.videoVersion=0,this.bgm=_(t.bgm.file,!0,"auto"),this.sfx=t.discs.flatMap((n,o)=>n.sfx.map(i=>this.track(i,!0,o))),this.voices=t.idle.map(n=>this.track(n,!1,-1)),this.lastInput=0,this.idleIndex=0,this.bands=new Float32Array(24),this.videoId=-1,this.video.addEventListener("error",()=>{this.video.hasAttribute("src")&&this.warn("记忆视频无法加载")})}track(t,e,n){return{el:_(t.file,e),file:t.file,volume:t.volume,disc:n,fade:0,active:!1}}connect(t,e){const n=this.context.createGain();return n.gain.value=e,this.context.createMediaElementSource(t).connect(n),n.connect(this.analyser),n}async unlock(){if(!this.context){this.context=new AudioContext,this.analyser=this.context.createAnalyser(),this.analyser.fftSize=2048,this.analyser.smoothingTimeConstant=.55,this.analyser.connect(this.context.destination),this.frequency=new Uint8Array(this.analyser.frequencyBinCount),this.connect(this.bgm,this.config.bgm.volume);for(const t of this.sfx)t.gain=this.connect(t.el,0);for(const t of this.voices)t.gain=this.connect(t.el,t.volume)}this.context.state!=="running"&&await this.context.resume()}play(t,e){return t.play().catch(n=>{n.name!=="AbortError"&&this.warn(e)})}async toggleBgm(){if(!this.config.bgm.file){this.warn("等待导入原背景音乐");return}this.bgm.paused?await Promise.all([this.unlock(),this.play(this.bgm,"背景音乐无法播放")]):this.bgm.pause()}input(t){this.lastInput=t;for(const{el:e}of this.voices)e.pause()}clearVideo(){this.video.pause(),this.video.hasAttribute("src")&&(this.video.removeAttribute("src"),this.video.load()),this.videoAlpha=0,this.videoId=-1,this.videoStarted=!1}prepareVideo(t){if(this.videoId===t)return;for(const n of this.sfx)n.el.preload=n.disc===t?"auto":"none";this.clearVideo(),this.videoId=t,this.videoVersion++;const e=this.config.discs[t].video;if(e){const n=new URL(F(e));this.config.videoRevision&&n.searchParams.set("v",this.config.videoRevision),this.video.src=n.href}}syncVideo({playing:t,id:e}){const n=t&&(!this.wasPlaying||this.videoId!==e);this.wasPlaying=t,n&&(this.prepareVideo(e),this.video.hasAttribute("src")&&(this.video.currentTime>0&&(this.video.currentTime=0),this.videoStarted=!0,this.play(this.video,"记忆视频无法加载")))}syncSfx({playing:t,id:e},n=!1){for(const o of this.sfx){if(o.active=t&&o.disc===e,!o.active){o.blocked=!1;continue}!this.context||!n&&this.context.state!=="running"||o.pending||!o.el.paused||!n&&o.blocked||(o.el.currentTime=0,o.pending=!0,o.el.play().then(()=>{o.blocked=!1}).catch(i=>{o.blocked=o.active,o.active&&i.name!=="AbortError"&&this.warn("独立音效无法加载")}).finally(()=>{o.pending=!1}))}}updateVideoBlend({playing:t,state:e},n,o){if(e==="Idle")return;const i=t&&o&&!this.video.error;this.videoAlpha=E(this.videoAlpha+n*(i?1/1.5:-1/2)),!t&&!this.videoAlpha&&this.videoStarted&&this.clearVideo()}reset(){this.clearVideo(),this.wasPlaying=!1;for(const t of this.sfx)t.el.pause(),t.active=!1,t.blocked=!1,t.fade=0,t.gain&&(t.gain.gain.value=0)}tick(t,e){var l;const{now:n}=t;if(this.syncVideo(t),t.state==="Idle"){if(this.lastInput=Math.min(this.lastInput,n),this.lastState&&this.lastState!=="Idle"&&this.clearVideo(),((l=this.context)==null?void 0:l.state)==="running"&&this.voices.length&&n-this.lastInput>=this.config.idleInterval){const r=this.voices[this.idleIndex++%this.voices.length];this.input(n),r.el.currentTime=0,this.play(r.el,"待机语音无法播放")}}else this.lastInput=n;if(this.lastState=t.state,!this.analyser)return;this.syncSfx(t);for(const r of this.sfx){const d=r.active&&!r.el.paused&&r.el.readyState>=2;r.fade=E(r.fade+e*(d?1/.8:-1/1.2)),r.gain.gain.value=r.volume*k(r.fade),!r.active&&r.fade===0&&!r.el.paused&&r.el.pause()}this.analyser.getByteFrequencyData(this.frequency);const o=this.frequency,i=this.context.sampleRate/this.analyser.fftSize;for(let r=0;r<24;r++){const d=Math.floor(50*280**(r/24)/i),p=Math.min(o.length,Math.max(d+1,Math.floor(50*280**((r+1)/24)/i)));let f=0;for(let u=d;u<p;u++)f+=o[u]**2;const h=p>d?Math.sqrt(f/(p-d))/255:0;this.bands[r]+=(h-this.bands[r])*Math.min(1,e*(h>this.bands[r]?20:7))}}get progress(){return this.bgm.duration>0&&Number.isFinite(this.bgm.duration)?this.bgm.currentTime/this.bgm.duration:0}destroy(){var t;this.reset();for(const e of[this.bgm,...this.voices.map(({el:n})=>n),...this.sfx.map(({el:n})=>n)])e.pause(),e.removeAttribute("src"),e.load();(t=this.context)==null||t.close()}}const oe="modulepreload",ie=function(s,t){return new URL(s,t).href},j={},se=function(t,e,n){let o=Promise.resolve();if(e&&e.length>0){let l=function(f){return Promise.all(f.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),d=document.querySelector("meta[property=csp-nonce]"),p=(d==null?void 0:d.nonce)||(d==null?void 0:d.getAttribute("nonce"));o=l(e.map(f=>{if(f=ie(f,n),f in j)return;j[f]=!0;const h=f.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!n)for(let b=r.length-1;b>=0;b--){const T=r[b];if(T.href===f&&(!h||T.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${f}"]${u}`))return;const v=document.createElement("link");if(v.rel=h?"stylesheet":oe,h||(v.as="script"),v.crossOrigin="",v.href=f,p&&v.setAttribute("nonce",p),document.head.appendChild(v),h)return new Promise((b,T)=>{v.addEventListener("load",b),v.addEventListener("error",()=>T(new Error(`Unable to preload CSS for ${f}`)))})}))}function i(l){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=l,window.dispatchEvent(r),!r.defaultPrevented)throw l}return o.then(l=>{for(const r of l||[])r.status==="rejected"&&i(r.reason);return t().catch(i)})},I=(s,t)=>Math.hypot(s.x-t.x,s.y-t.y,s.z-t.z),re=[[8,6],[12,10],[16,14],[20,18]];class ae{constructor(){this.clear()}clear(){this.motion=[],this.pose="",this.frames=0,this.latched="",this.last=-1/0}detect(t,e){if(!t)return this.motion=[],this.pose=this.latched="",this.frames=0,null;const n=t[0],o=Math.max(.03,I(n,t[9])),i=re.map(([m,v])=>I(n,t[m])>I(n,t[v])+.19*o),l=i[0]&&!i.slice(1).some(Boolean),r=i.every(Boolean)?"OPEN":i.every(m=>!m)?"FIST":"";r!==this.pose&&(this.frames=0,this.pose=r),this.frames++,!r&&this.frames>=2&&(this.latched="");const d={time:e,x:1-t[8].x,y:t[9].y,point:l};if(this.motion.push(d),this.motion=this.motion.filter(m=>e-m.time<420),e-this.last<780)return null;const p=this.motion[0],f=d.x-p.x,h=d.y-p.y;let u=null;return e-p.time>=100&&(Math.abs(f)>.14&&Math.abs(f)>Math.abs(h)*1.5&&this.motion.every(m=>m.point)?u=f>0?"RIGHT":"LEFT":Math.abs(h)>.14&&Math.abs(h)>Math.abs(f)*1.6&&(u=h<0?"UP":"DOWN")),!u&&r&&r!==this.latched&&this.frames>=4&&Math.abs(h)<.065&&(u=r),u&&(this.last=e,this.motion=[],u===r&&(this.latched=r)),u}}class le{constructor(t,e){z(this,"tick",t=>{if(!this.active)return;const e=Math.max(66,Math.min(150,this.inferenceMs*4));if(!document.hidden&&t-this.lastFrame>=e&&this.video.readyState>=2&&this.video.currentTime!==this.videoTime){this.lastFrame=t,this.videoTime=this.video.currentTime;const n=performance.now(),o=this.model.detectForVideo(this.video,t).landmarks[0];this.inferenceMs+=(performance.now()-n-this.inferenceMs)*.2;const i=this.recognizer.detect(o,t);this.debug&&(this.debug.textContent=i||(o?"HAND":"—")),i&&this.dispatch(i)}this.frame=requestAnimationFrame(this.tick)});this.dispatch=t,this.recognizer=new ae,this.debug=e,this.video=document.createElement("video"),this.video.muted=this.video.playsInline=!0}async start(){var t;if(!((t=navigator.mediaDevices)!=null&&t.getUserMedia))throw new Error("摄像头需要 HTTPS 或 localhost。");this.stream=await navigator.mediaDevices.getUserMedia({audio:!1,video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}});try{this.video.srcObject=this.stream;const{FilesetResolver:e,HandLandmarker:n}=await se(async()=>{const{FilesetResolver:l,HandLandmarker:r}=await import("./vision_bundle-4X_9vGqg.js");return{FilesetResolver:l,HandLandmarker:r}},[],import.meta.url),o=new URL("vision/",document.baseURI),i=await e.forVisionTasks(o.href.replace(/\/$/,""));this.model=await n.createFromOptions(i,{baseOptions:{modelAssetPath:new URL("hand_landmarker.task",o).href},runningMode:"VIDEO",numHands:1,minHandDetectionConfidence:.65,minHandPresenceConfidence:.65,minTrackingConfidence:.65}),await this.video.play(),this.active=!0,this.recognizer.clear(),this.lastFrame=-1/0,this.inferenceMs=16.5,this.tick(performance.now())}catch(e){throw this.stop(),e}}stop(){var t,e;this.active=!1,cancelAnimationFrame(this.frame),(t=this.stream)==null||t.getTracks().forEach(n=>n.stop()),this.video.srcObject=null,(e=this.model)==null||e.close(),this.model=null,this.stream=null}}const ce=s=>document.getElementById(s),W=new URLSearchParams(location.search),a=Object.fromEntries(["cabinet","deck","scene","frame","status","number","title","spectrum","bgm","progress","welcome","enter","fatal","mode","return","reset","camera","fullscreen","message","debug","gesture"].map(s=>[s,ce(s)]));let y=W.get("mode")==="vcd"?"vcd":"player",G,D="";function w(s,t=!1){clearTimeout(G),a.message.textContent=s,a.message.hidden=!s,t||(G=setTimeout(()=>w(D,!0),4e3))}function B(s){y=s,a.deck.classList.toggle("player",y==="player"),a.deck.classList.toggle("vcd",y==="vcd"),a.frame.hidden=y==="vcd"||!a.deck.classList.contains("has-frame"),a.mode.textContent=y==="player"?"4:3 VCD":"16:9 PLAYER",a.mode.setAttribute("aria-label","切换至 "+a.mode.textContent)}async function N(){if(document.fullscreenElement)await document.exitFullscreen();else if(a.cabinet.classList.contains("immersive"))a.cabinet.classList.remove("immersive");else try{if(!a.cabinet.requestFullscreen)throw new Error;await a.cabinet.requestFullscreen()}catch{a.cabinet.classList.add("immersive")}}const P=s=>String(s).padStart(2,"0");function M(s,t){s.textContent!==t&&(s.textContent=t)}function fe(s,t){M(a.status,`${P(s.displayId+1)}/${P(s.count)}  ${K[s.state]}`),M(a.number,"NO. "+P(s.displayId+1)),M(a.title,t.config.discs[s.displayId].title);const e=y==="vcd"&&s.memory>.5,n=y==="player"?1:e?O(.52,.95,s.memory):1-O(.05,.48,s.memory);a.title.classList.toggle("play-title",e),a.title.style.opacity=s.titleOpacity*n,a.deck.style.setProperty("--memory",k(s.memory)),a.deck.dataset.state=s.state;const o=t.progress*100;a.progress.firstElementChild.style.width=o+"%",a.progress.firstElementChild.classList.toggle("has-progress",o>.1),a.progress.setAttribute("aria-valuenow",Math.floor(o));const i=!t.bgm.paused;a.bgm.classList.toggle("playing",i),a.bgm.setAttribute("aria-label",i?"暂停背景音乐":"播放背景音乐")}const R=a.spectrum.getContext("2d"),V=new Int8Array(24).fill(-1);let X;function de(s){const t=y==="player"&&a.deck.classList.contains("has-frame");let e=t!==X;for(let i=0;i<24;i++){const l=Math.round(s[i]*8);e||(e=l!==V[i]),V[i]=l}if(!e)return;X=t;const{width:n,height:o}=a.spectrum;R.clearRect(0,0,n,o);for(let i=0;i<8;i++){R.fillStyle=t?"#3e452a":`rgb(${112+i*13},${183+i*9},${156+i*11})`;for(let l=0;l<24;l++)R.globalAlpha=i<V[l]?.9:.08,R.fillRect(l*10+2,o-(i+1)*10+2,6,6)}}async function he(){const s=await fetch(new URL("media.json",document.baseURI));if(!s.ok)throw new Error("无法读取媒体配置。");const t=await s.json();if(t.discs.length!==8)throw new Error("媒体配置须有八张光盘。");let e=new L(a.scene);const n=new Q(t.discs.length),o=new ne(t,w),i=W.has("debug");let l=!1,r=!1;const d=()=>o.unlock().catch(()=>w("浏览器未启用音频。")),p=()=>{l||(l=!0,a.welcome.hidden=!0,o.prepareVideo(n.id),t.bgm.file?o.toggleBgm().catch(()=>w("浏览器未启用音频。")):d())};function f(c){if(!l&&c!=="BGM_TOGGLE"&&p(),c==="BGM_TOGGLE")return l?o.toggleBgm().catch(()=>w("背景音乐无法播放")):p(),o.input(n.now),!0;const g=n.act(c);return g&&(o.input(n.now),(c==="LEFT"||c==="RIGHT"||n.state==="DraggingOut")&&!n.playing&&!o.videoAlpha&&o.prepareVideo(n.id),o.syncVideo(n),o.syncSfx(n,!0)),c==="RESET"&&o.reset(),g}window.dispatchAction=f,i&&(window.childhoodDebug={state:n,media:o,get renderer(){return e}});const h=new le(f,i?a.gesture:null);i&&a.debug.prepend(h.video),a.camera.onclick=async()=>{if(h.active){h.stop(),a.camera.textContent="开启摄像头",a.debug.hidden=!0;return}a.camera.disabled=!0;try{await h.start(),a.camera.textContent="关闭摄像头",a.debug.hidden=!i}catch{w("摄像头不可用。你仍可用键盘、鼠标或触屏。")}finally{a.camera.disabled=!1}},a.enter.onclick=p,a.mode.onclick=()=>B(y==="player"?"vcd":"player"),a.return.onclick=()=>f("DOWN"),a.reset.onclick=()=>f("RESET"),a.bgm.onclick=()=>f("BGM_TOGGLE"),a.fullscreen.onclick=N,B(y);const u={ArrowLeft:"LEFT",ArrowRight:"RIGHT",ArrowUp:"UP",ArrowDown:"DOWN",o:"OPEN",f:"FIST",r:"RESET",b:"BGM_TOGGLE",0:"RESET",Insert:"RESET",1:"UP",2:"OPEN",3:"FIST",4:"DOWN",5:"RESET"};window.addEventListener("keydown",c=>{if(c.repeat||c.ctrlKey||c.metaKey||c.altKey)return;if(c.key==="Escape"&&a.cabinet.classList.remove("immersive"),c.key==="F11"){c.preventDefault(),N();return}if(c.key===" "&&c.target instanceof HTMLButtonElement)return;const g=c.key===" "?n.state==="Showcase"?"FIST":"OPEN":u[c.key]||u[c.key.toLowerCase()];g&&(c.preventDefault(),f(g))});let m;a.scene.onpointerdown=c=>{!c.isPrimary||c.button!==0||(m={id:c.pointerId,x:c.clientX,y:c.clientY},a.scene.setPointerCapture(c.pointerId))},a.scene.onpointercancel=a.scene.onlostpointercapture=()=>{m=null},a.scene.onpointerup=c=>{if((m==null?void 0:m.id)!==c.pointerId)return;const g=c.clientX-m.x,x=c.clientY-m.y;if(m=null,Math.max(Math.abs(g),Math.abs(x))>28){f(Math.abs(g)>=Math.abs(x)?g<0?"RIGHT":"LEFT":x<0?"UP":"DOWN");return}const A=a.scene.getBoundingClientRect(),C=(c.clientX-A.left-A.width*.5)/A.height,H=y==="player"?.225:.2;Math.abs(C)<H||["Showcase","Stopped","Ready"].includes(n.state)?f("CENTER"):f(C<0?"LEFT":"RIGHT")};const v=async()=>{const[c,g]=await Promise.all([U(t.frame),e.loadArtwork(t)]);c&&(a.frame.src=c.src,a.deck.classList.add("has-frame"),a.frame.hidden=y==="vcd");const x=[];g.length!==t.discs.length&&x.push(`光盘原图 ${g.length}/8`),c||x.push("播放器外框"),t.bgm.file||x.push("背景音乐"),D=x.length?"原素材待导入 · "+x.join(" / "):"",w(D,!0)};await v(),a.scene.addEventListener("webglcontextlost",c=>{c.preventDefault(),r=!0,e.destroy(),w("WebGL 连接中断，等待浏览器恢复。",!0)}),a.scene.addEventListener("webglcontextrestored",async()=>{try{e=new L(a.scene),await v(),r=!1}catch{w("无法恢复 WebGL。",!0)}});let b=performance.now();const T=b;let S;function q(c){const g=(c-b)/1e3,x=Math.min(.05,Math.max(0,g));b=c,n.tick((c-T)/1e3,x),o.tick(n,x),r||(e.filterVideo(o,n.now),o.updateVideoBlend(n,x,e.lastMediaVersion===o.videoVersion),e.render(y,n,o,Math.min(.12,g))),fe(n,o),de(o.bands),S=requestAnimationFrame(q)}S=requestAnimationFrame(q),window.addEventListener("pagehide",c=>{h.stop(),a.camera.textContent="开启摄像头",a.debug.hidden=!0,!c.persisted&&(cancelAnimationFrame(S),e.destroy(),o.destroy())})}he().catch(s=>{console.error(s),a.welcome.hidden=!0,a.fatal.hidden=!1,a.fatal.textContent=s.message});
