var Q=Object.defineProperty;var J=(s,e,t)=>e in s?Q(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var L=(s,e,t)=>J(s,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))n(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const l of i.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function t(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(o){if(o.ep)return;o.ep=!0;const i=t(o);fetch(o.href,i)}})();const Z={Idle:"SELECT",DraggingOut:"LOADING",Ready:"READY",Expanding:"DECODE",Showcase:"PLAY",Stopping:"PAUSE",Stopped:"PAUSE",Returning:"RETURN"},E=s=>Math.max(0,Math.min(1,s)),S=s=>E(s)**2*(3-2*E(s)),z=(s,e,t)=>S((t-s)/(e-s));class ee{constructor(e){this.count=e,this.now=0,this.reset()}reset(){Object.assign(this,{state:"Idle",id:0,old:0,direction:1,flipStart:-1/0,burst:-100,pull:0,zoom:1,speed:0,spin:0,orbit:0,memory:0,rear:0,opacity:0,revealStart:null,artworkFadeStart:null,playedId:-1})}get playing(){return this.state==="Expanding"||this.state==="Showcase"}get flip(){return E(this.now-this.flipStart)}get displayId(){return this.flip<.5?this.old:this.id}get titleOpacity(){return S(Math.abs(this.flip*2-1))}act(e){const t=this.state;if(e==="CENTER")return this.act(t==="Idle"?"UP":t==="Showcase"?"FIST":"OPEN");if(e==="RESET")this.reset();else if(["LEFT","RIGHT"].includes(e)&&this.flip>=1)this.old=this.id,this.direction=e==="RIGHT"?1:-1,this.id=(this.id+this.direction+this.count)%this.count,this.flipStart=this.now;else if(e==="UP"&&t==="Idle")this.state="DraggingOut";else if(e==="OPEN"&&["Ready","Stopped"].includes(t))this.state="Expanding",this.burst=this.now;else if(e==="FIST"&&t==="Showcase")this.state="Stopping",this.burst=this.now;else if(e==="DOWN"&&["Ready","Stopped","Showcase"].includes(t))this.state="Returning";else return!1;return!0}tick(e,t){this.now=e;const n=this.state,o=this.playing,i=["Idle","Returning"].includes(n)?0:1;this.pull+=(i-this.pull)*t*5,this.zoom+=((o?1.65:1)-this.zoom)*t*4.5,this.speed+=((o?.9:0)-this.speed)*t*4,this.spin+=this.speed*t,this.orbit+=t*(n==="Idle"?.18:.06),n==="DraggingOut"&&this.pull>.99&&(this.state="Ready"),n==="Expanding"&&1.65-this.zoom<.015&&(this.state="Showcase"),n==="Stopping"&&this.zoom-1<.01&&this.speed<.015&&(this.state="Stopped"),n==="Returning"&&this.pull<.005&&this.zoom-1<.01&&Object.assign(this,{state:"Idle",pull:0,zoom:1,spin:0,speed:0}),this.memory=this.state==="Idle"?0:this.memory+((o?1:0)-this.memory)*t*(o?1.8:.65),o?(this.revealStart??(this.revealStart=e),(this.artworkFadeStart===null||this.playedId!==this.id)&&(this.artworkFadeStart=e),this.playedId=this.id,e-this.revealStart>=.5&&(this.rear=E(this.rear+t/2.5)),this.opacity=E((e-this.artworkFadeStart-2)/2.5)):(this.revealStart=this.artworkFadeStart=null,this.rear=E(this.rear-t/2),this.opacity=E(this.opacity-t/2))}}const te=`#version 300 es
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
uniform vec4 uPlayerWindow;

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

    vec2 playerUV = uPlayerWindow.xy + vUV.st*uPlayerWindow.zw;
    vec2 p = playerUV-0.5;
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
    vec3 videoColor = texture(videoInput,(playerUV-0.5)*cover+0.5).rgb;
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
    p /= 0.59;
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
        if (d >= 3.8) continue;
        float id=mod(selected+k,float(textureSize(artworkInput,0).z));
        float focus=1.0-smoothstep(0.0,1.0,d);
        float phase=x*1.7;
        float scale=1.0-d*0.045;
        vec2 center=vec2(x*0.35,0.14-d*0.015+hover);
        center.y+=sin(t*1.1+phase)*0.026*(1.0-focus);
        center.x+=sin(t*0.65+phase)*0.008*(1.0-focus);
        scale*=1.0+sin(t*0.85+phase)*0.018*(1.0-focus);
        center.x+=sign(x)*pull*0.035*(1.0-focus);
        center.y-=pull*0.20*(1.0-focus);
        center.y-=hover*pull*focus;
        scale=mix(scale*(1.0-pull*0.30),zoom*(1.0+pull*0.12),focus);
        float rearFade = smoothstep(0.0,1.0,clamp(uFX.w,0.0,1.0));
        float rearWeight = 1.0-focus;
        float rearOpacity = mix(1.0,0.00,rearFade*rearWeight);
        center.y -= 1.50*rearFade*rearWeight;
        vec2 fp=(p-center)/scale;
        fp.x/=max(0.8,1.0-d*0.02*(1.0-focus));
        float idleSpin = sin(t*0.35+id*1.7)*0.12;
        float angle = idleSpin+spin*pull*focus;
        vec3 before=color;
        float pixelLevel=d<0.001 ? -2.0+decodeProgress : d;
        vec3 rendered=disc(fp,id,angle,color,pixelLevel);
        float visibility=1.0-smoothstep(3.0,3.8,d);
        float discFade = smoothstep(0.0,1.0,clamp(uVideo.w,0.0,1.0));
        float discOpacity = mix(1.0,clamp(uVideo.z,0.0,1.0),discFade*focus);
        color=mix(before,rendered,visibility*discOpacity*rearOpacity);
        if (focus > 0.0 && rearOpacity > 0.0) {
            float edgeDist=abs(length(fp)-0.235);
            float rim=exp(-edgeDist*420.0);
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
`,ne=`#version 300 es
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
`,oe=`#version 300 es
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
`,ie=`#version 300 es
out vec3 vUV;
void main(){
  vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  vUV=vec3(q,0.0);
  gl_Position=vec4(q*2.0-1.0,0.0,1.0);
}`,F=s=>new URL("assets/"+s,document.baseURI).href,q={left:.032297,bottom:.268863,width:.935406,height:.600425};function U(s){return s?new Promise(e=>{const t=new Image;t.onload=()=>e(t),t.onerror=()=>e(null),t.src=F(s)}):Promise.resolve(null)}class _{constructor(e){const t=e.getContext("webgl2",{alpha:!1,antialias:!1,preserveDrawingBuffer:!1});if(!t)throw new Error("此浏览器需要 WebGL 2.0 来显示光盘。");this.gl=t,this.canvas=e,this.canvasSize=e.getBoundingClientRect(),this.resizeObserver=new ResizeObserver(([n])=>{this.canvasSize=n.contentRect}),this.resizeObserver.observe(e),this.programs={};for(const[n,o]of Object.entries({player:te,vcd:ne,filter:oe})){const i=t.createProgram(),l=[[t.VERTEX_SHADER,ie],[t.FRAGMENT_SHADER,o]].map(([a,d])=>{const p=t.createShader(a);if(t.shaderSource(p,d),t.compileShader(p),!t.getShaderParameter(p,t.COMPILE_STATUS))throw new Error(n+": "+t.getShaderInfoLog(p));return t.attachShader(i,p),p});if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(i));for(const a of l)t.detachShader(i,a),t.deleteShader(a);this.programs[n]={program:i,uniforms:new Map}}this.artwork=this.texture(t.TEXTURE_2D_ARRAY,1),this.video=this.texture(t.TEXTURE_2D,0),this.filtered=this.texture(t.TEXTURE_2D,0),this.fbo=t.createFramebuffer(),this.artworkMask=0,this.quality=1,this.avgFrame=1/60,this.lastVideoTime=-1,this.lastMediaVersion=-1,this.discOrder=Int32Array.from({length:9},(n,o)=>o);for(const n of[this.video,this.filtered])t.bindTexture(t.TEXTURE_2D,n),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))}texture(e,t){const n=this.gl,o=n.createTexture();n.activeTexture(n.TEXTURE0+t),n.bindTexture(e,o);for(const i of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(e,i,n.LINEAR);for(const i of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(e,i,n.CLAMP_TO_EDGE);return o}async loadArtwork(e){const t=this.gl,n=1221,o=1079,l=new OffscreenCanvas(n,o).getContext("2d",{willReadFrequently:!0});l.setTransform(1,0,0,-1,0,o);const a=await U(e.overlay);t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D_ARRAY,this.artwork),t.texStorage3D(t.TEXTURE_2D_ARRAY,1,t.RGBA8,n,o,e.discs.length);const d=[];for(const[p,f]of e.discs.entries()){const h=await U(f.art);if(h){if(l.clearRect(0,0,n,o),l.drawImage(h,0,0,n,o),a){l.globalCompositeOperation="source-atop",l.globalAlpha=.45;const u=n/1.2,m=o/1.5933;l.drawImage(a,(n-u)/2,(o-m)/2,u,m),l.globalCompositeOperation="source-over",l.globalAlpha=1}t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D_ARRAY,this.artwork),t.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,p,n,o,1,t.RGBA,t.UNSIGNED_BYTE,l.getImageData(0,0,n,o).data),this.artworkMask|=1<<p,d.push(f.id)}}return d}use(e){this.active=this.programs[e],this.gl.useProgram(this.active.program)}uniform(e,t,...n){const{uniforms:o,program:i}=this.active;o.has(e)||o.set(e,this.gl.getUniformLocation(i,e)),this.gl["uniform"+t](o.get(e),...n)}filterVideo(e,t){var d;const n=this.gl,o=e.video;if(o.readyState<2||o.seeking||!o.videoWidth||!o.videoHeight||o.paused&&!e.videoAlpha||o.currentTime===this.lastVideoTime&&e.videoVersion===this.lastMediaVersion)return;const i=(d=o.getVideoPlaybackQuality)==null?void 0:d.call(o).totalVideoFrames;if(e.videoVersion===this.lastMediaVersion&&i>0&&i===this.lastVideoFrames&&Math.abs(o.currentTime-this.lastVideoTime)<.12)return;n.activeTexture(n.TEXTURE0);const l=Math.min(960,o.videoWidth),a=Math.round(l*o.videoHeight/o.videoWidth);(l!==this.filterWidth||a!==this.filterHeight)&&(this.filterWidth=l,this.filterHeight=a,n.bindTexture(n.TEXTURE_2D,this.filtered),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,l,a,0,n.RGBA,n.UNSIGNED_BYTE,null)),n.bindTexture(n.TEXTURE_2D,this.video),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,o),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.bindFramebuffer(n.FRAMEBUFFER,this.fbo),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,this.filtered,0),n.viewport(0,0,l,a),this.use("filter"),this.uniform("videoInput","1i",0),this.uniform("uFilter","4f",t,.55,.35,.025),n.drawArrays(n.TRIANGLES,0,3),n.bindFramebuffer(n.FRAMEBUFFER,null),this.lastVideoTime=o.currentTime,this.lastMediaVersion=e.videoVersion,this.lastVideoFrames=i}render(e,t,n,o){const{gl:i,canvas:l}=this;this.avgFrame+=(o-this.avgFrame)*.025,this.avgFrame>.036?this.quality=Math.max(.48,this.quality-.004):this.avgFrame<.022&&(this.quality=Math.min(1,this.quality+.001));const a=Math.min(1.6,devicePixelRatio)*this.quality,{width:d,height:p}=this.canvasSize,f=Math.max(2,Math.round(d*a/4)*4),h=Math.max(2,Math.round(p*a/4)*4);if((l.width!==f||l.height!==h)&&(l.width=f,l.height=h),i.viewport(0,0,f,h),this.use(e),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.filtered),this.uniform("videoInput","1i",0),this.uniform("artworkInput","1i",1),this.uniform("uArtworkMask","1i",this.artworkMask),e==="player"){const{left:v,bottom:y,width:T,height:R}=q;this.uniform("uAspect","1f",1280/720),this.uniform("uPlayerWindow","4f",v,y,T,R)}else this.uniform("uAspect","1f",d/Math.max(p,1));this.uniform("uVideoAspect","1f",n.video.videoWidth/n.video.videoHeight||16/9),this.uniform("uTime","1f",t.now),this.uniform("uMemory","1f",t.memory),this.uniform("uMotion","4f",t.pull,t.zoom,t.spin,t.orbit),this.uniform("uControl","4f",t.id,t.flip,t.old,t.direction);const u=t.flip,m=t.direction*(1-u*u*(3-2*u));this.discOrder.sort((v,y)=>Math.abs(y-4+m)-Math.abs(v-4+m)||v-y),this.uniform("uDiscOrder[0]","1iv",this.discOrder),this.uniform("uFX","4f",t.now-t.burst,t.speed/.9,t.pull,t.rear),this.uniform("uVideo","4f",n.videoAlpha,.95,.4,t.opacity),i.drawArrays(i.TRIANGLES,0,3)}destroy(){this.resizeObserver.disconnect();const{gl:e}=this;for(const{program:t}of Object.values(this.programs))e.deleteProgram(t);for(const t of[this.video,this.filtered,this.artwork])e.deleteTexture(t);e.deleteFramebuffer(this.fbo)}}function j(s,e,t="none"){const n=new Audio;return n.loop=e,n.preload=t,s&&(n.src=F(s)),n}class se{constructor(e,t){this.config=e,this.warn=t,this.video=document.createElement("video"),this.video.loop=this.video.muted=this.video.defaultMuted=this.video.playsInline=!0,this.video.preload="auto",this.videoAlpha=0,this.videoVersion=0,this.bgm=j(e.bgm.file,!0,"auto"),this.sfx=e.discs.flatMap((n,o)=>n.sfx.map(i=>this.track(i,!0,o))),this.voices=e.idle.map(n=>this.track(n,!1,-1)),this.lastInput=0,this.idleIndex=0,this.bands=new Float32Array(24),this.videoId=-1,this.video.addEventListener("error",()=>{this.video.hasAttribute("src")&&this.warn("记忆视频无法加载")})}track(e,t,n){return{el:j(e.file,t),file:e.file,volume:e.volume,disc:n,fade:0,active:!1}}connect(e,t){const n=this.context.createGain();return n.gain.value=t,this.context.createMediaElementSource(e).connect(n),n.connect(this.analyser),n}async unlock(){if(!this.context){this.context=new AudioContext,this.analyser=this.context.createAnalyser(),this.analyser.fftSize=2048,this.analyser.smoothingTimeConstant=.55,this.analyser.connect(this.context.destination),this.frequency=new Uint8Array(this.analyser.frequencyBinCount),this.connect(this.bgm,this.config.bgm.volume);for(const e of this.sfx)e.gain=this.connect(e.el,0);for(const e of this.voices)e.gain=this.connect(e.el,e.volume)}this.context.state!=="running"&&await this.context.resume()}play(e,t){return e.play().catch(n=>{n.name!=="AbortError"&&this.warn(t)})}async toggleBgm(){if(!this.config.bgm.file){this.warn("等待导入原背景音乐");return}this.bgm.paused?await Promise.all([this.unlock(),this.play(this.bgm,"背景音乐无法播放")]):this.bgm.pause()}input(e){this.lastInput=e;for(const{el:t}of this.voices)t.pause()}clearVideo(){this.video.pause(),this.video.hasAttribute("src")&&(this.video.removeAttribute("src"),this.video.load()),this.videoAlpha=0,this.videoId=-1,this.videoStarted=!1}prepareVideo(e){if(this.videoId===e)return;for(const n of this.sfx)n.el.preload=n.disc===e?"auto":"none";this.clearVideo(),this.videoId=e,this.videoVersion++;const t=this.config.discs[e].video;if(t){const n=new URL(F(t));this.config.videoRevision&&n.searchParams.set("v",this.config.videoRevision),this.video.src=n.href}}syncVideo({playing:e,id:t}){const n=e&&(!this.wasPlaying||this.videoId!==t);this.wasPlaying=e,n&&(this.prepareVideo(t),this.video.hasAttribute("src")&&(this.video.currentTime>0&&(this.video.currentTime=0),this.videoStarted=!0,this.play(this.video,"记忆视频无法加载")))}syncSfx({playing:e,id:t},n=!1){for(const o of this.sfx){if(o.active=e&&o.disc===t,!o.active){o.blocked=!1;continue}!this.context||!n&&this.context.state!=="running"||o.pending||!o.el.paused||!n&&o.blocked||(o.el.currentTime=0,o.pending=!0,o.el.play().then(()=>{o.blocked=!1}).catch(i=>{o.blocked=o.active,o.active&&i.name!=="AbortError"&&this.warn("独立音效无法加载")}).finally(()=>{o.pending=!1}))}}updateVideoBlend({playing:e,state:t},n,o){if(t==="Idle")return;const i=e&&o&&!this.video.error;this.videoAlpha=E(this.videoAlpha+n*(i?1/1.5:-1/2)),!e&&!this.videoAlpha&&this.videoStarted&&this.clearVideo()}reset(){this.clearVideo(),this.wasPlaying=!1;for(const e of this.sfx)e.el.pause(),e.active=!1,e.blocked=!1,e.fade=0,e.gain&&(e.gain.gain.value=0)}tick(e,t){var l;const{now:n}=e;if(this.syncVideo(e),e.state==="Idle"){if(this.lastInput=Math.min(this.lastInput,n),this.lastState&&this.lastState!=="Idle"&&this.clearVideo(),((l=this.context)==null?void 0:l.state)==="running"&&this.voices.length&&n-this.lastInput>=this.config.idleInterval){const a=this.voices[this.idleIndex++%this.voices.length];this.input(n),a.el.currentTime=0,this.play(a.el,"待机语音无法播放")}}else this.lastInput=n;if(this.lastState=e.state,!this.analyser)return;this.syncSfx(e);for(const a of this.sfx){const d=a.active&&!a.el.paused&&a.el.readyState>=2;a.fade=E(a.fade+t*(d?1/.8:-1/1.2)),a.gain.gain.value=a.volume*S(a.fade),!a.active&&a.fade===0&&!a.el.paused&&a.el.pause()}this.analyser.getByteFrequencyData(this.frequency);const o=this.frequency,i=this.context.sampleRate/this.analyser.fftSize;for(let a=0;a<24;a++){const d=Math.floor(50*280**(a/24)/i),p=Math.min(o.length,Math.max(d+1,Math.floor(50*280**((a+1)/24)/i)));let f=0;for(let u=d;u<p;u++)f+=o[u]**2;const h=p>d?Math.sqrt(f/(p-d))/255:0;this.bands[a]+=(h-this.bands[a])*Math.min(1,t*(h>this.bands[a]?20:7))}}get progress(){return this.bgm.duration>0&&Number.isFinite(this.bgm.duration)?this.bgm.currentTime/this.bgm.duration:0}destroy(){var e;this.reset();for(const t of[this.bgm,...this.voices.map(({el:n})=>n),...this.sfx.map(({el:n})=>n)])t.pause(),t.removeAttribute("src"),t.load();(e=this.context)==null||e.close()}}const re="modulepreload",ae=function(s,e){return new URL(s,e).href},G={},le=function(e,t,n){let o=Promise.resolve();if(t&&t.length>0){let l=function(f){return Promise.all(f.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const a=document.getElementsByTagName("link"),d=document.querySelector("meta[property=csp-nonce]"),p=(d==null?void 0:d.nonce)||(d==null?void 0:d.getAttribute("nonce"));o=l(t.map(f=>{if(f=ae(f,n),f in G)return;G[f]=!0;const h=f.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!n)for(let y=a.length-1;y>=0;y--){const T=a[y];if(T.href===f&&(!h||T.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${f}"]${u}`))return;const v=document.createElement("link");if(v.rel=h?"stylesheet":re,h||(v.as="script"),v.crossOrigin="",v.href=f,p&&v.setAttribute("nonce",p),document.head.appendChild(v),h)return new Promise((y,T)=>{v.addEventListener("load",y),v.addEventListener("error",()=>T(new Error(`Unable to preload CSS for ${f}`)))})}))}function i(l){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=l,window.dispatchEvent(a),!a.defaultPrevented)throw l}return o.then(l=>{for(const a of l||[])a.status==="rejected"&&i(a.reason);return e().catch(i)})},I=(s,e)=>Math.hypot(s.x-e.x,s.y-e.y,s.z-e.z),ce=[[8,6],[12,10],[16,14],[20,18]];class fe{constructor(){this.clear()}clear(){this.motion=[],this.pose="",this.frames=0,this.latched="",this.last=-1/0}detect(e,t){if(!e)return this.motion=[],this.pose=this.latched="",this.frames=0,null;const n=e[0],o=Math.max(.03,I(n,e[9])),i=ce.map(([m,v])=>I(n,e[m])>I(n,e[v])+.19*o),l=i[0]&&!i.slice(1).some(Boolean),a=i.every(Boolean)?"OPEN":i.every(m=>!m)?"FIST":"";a!==this.pose&&(this.frames=0,this.pose=a),this.frames++,!a&&this.frames>=2&&(this.latched="");const d={time:t,x:1-e[8].x,y:e[9].y,point:l};if(this.motion.push(d),this.motion=this.motion.filter(m=>t-m.time<420),t-this.last<780)return null;const p=this.motion[0],f=d.x-p.x,h=d.y-p.y;let u=null;return t-p.time>=100&&(Math.abs(f)>.14&&Math.abs(f)>Math.abs(h)*1.5&&this.motion.every(m=>m.point)?u=f>0?"RIGHT":"LEFT":Math.abs(h)>.14&&Math.abs(h)>Math.abs(f)*1.6&&(u=h<0?"UP":"DOWN")),!u&&a&&a!==this.latched&&this.frames>=4&&Math.abs(h)<.065&&(u=a),u&&(this.last=t,this.motion=[],u===a&&(this.latched=a)),u}}class de{constructor(e,t){L(this,"tick",e=>{if(!this.active)return;const t=Math.max(66,Math.min(150,this.inferenceMs*4));if(!document.hidden&&e-this.lastFrame>=t&&this.video.readyState>=2&&this.video.currentTime!==this.videoTime){this.lastFrame=e,this.videoTime=this.video.currentTime;const n=performance.now(),o=this.model.detectForVideo(this.video,e).landmarks[0];this.inferenceMs+=(performance.now()-n-this.inferenceMs)*.2;const i=this.recognizer.detect(o,e);this.debug&&(this.debug.textContent=i||(o?"HAND":"—")),i&&this.dispatch(i)}this.frame=requestAnimationFrame(this.tick)});this.dispatch=e,this.recognizer=new fe,this.debug=t,this.video=document.createElement("video"),this.video.muted=this.video.playsInline=!0}async start(){var e;if(!((e=navigator.mediaDevices)!=null&&e.getUserMedia))throw new Error("摄像头需要 HTTPS 或 localhost。");this.stream=await navigator.mediaDevices.getUserMedia({audio:!1,video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}});try{this.video.srcObject=this.stream;const{FilesetResolver:t,HandLandmarker:n}=await le(async()=>{const{FilesetResolver:l,HandLandmarker:a}=await import("./vision_bundle-4X_9vGqg.js");return{FilesetResolver:l,HandLandmarker:a}},[],import.meta.url),o=new URL("vision/",document.baseURI),i=await t.forVisionTasks(o.href.replace(/\/$/,""));this.model=await n.createFromOptions(i,{baseOptions:{modelAssetPath:new URL("hand_landmarker.task",o).href},runningMode:"VIDEO",numHands:1,minHandDetectionConfidence:.65,minHandPresenceConfidence:.65,minTrackingConfidence:.65}),await this.video.play(),this.active=!0,this.recognizer.clear(),this.lastFrame=-1/0,this.inferenceMs=16.5,this.tick(performance.now())}catch(t){throw this.stop(),t}}stop(){var e,t;this.active=!1,cancelAnimationFrame(this.frame),(e=this.stream)==null||e.getTracks().forEach(n=>n.stop()),this.video.srcObject=null,(t=this.model)==null||t.close(),this.model=null,this.stream=null}}const he=s=>document.getElementById(s),$=new URLSearchParams(location.search),r=Object.fromEntries(["cabinet","deck","scene","frame","status","number","title","spectrum","bgm","progress","welcome","enter","fatal","mode","return","reset","camera","fullscreen","message","debug","gesture"].map(s=>[s,he(s)]));let x=$.get("mode")==="vcd"?"vcd":"player",B,D="";const{left:N,bottom:X,width:pe,height:ue}=q;r.deck.style.setProperty("--player-window-inset",[1-X-ue,1-N-pe,X,N].map(s=>`${s*100}%`).join(" "));function w(s,e=!1){clearTimeout(B),r.message.textContent=s,r.message.hidden=!s,e||(B=setTimeout(()=>w(D,!0),4e3))}function W(s){x=s,r.deck.classList.toggle("player",x==="player"),r.deck.classList.toggle("vcd",x==="vcd"),r.frame.hidden=x==="vcd"||!r.deck.classList.contains("has-frame"),r.mode.textContent=x==="player"?"4:3 VCD":"16:9 PLAYER",r.mode.setAttribute("aria-label","切换至 "+r.mode.textContent)}async function H(){if(document.fullscreenElement)await document.exitFullscreen();else if(r.cabinet.classList.contains("immersive"))r.cabinet.classList.remove("immersive");else try{if(!r.cabinet.requestFullscreen)throw new Error;await r.cabinet.requestFullscreen()}catch{r.cabinet.classList.add("immersive")}}const P=s=>String(s).padStart(2,"0");function V(s,e){s.textContent!==e&&(s.textContent=e)}function me(s,e){V(r.status,`${P(s.displayId+1)}/${P(s.count)}  ${Z[s.state]}`),V(r.number,"NO. "+P(s.displayId+1)),V(r.title,e.config.discs[s.displayId].title);const t=x==="vcd"&&s.memory>.5,n=x==="player"?1:t?z(.52,.95,s.memory):1-z(.05,.48,s.memory);r.title.classList.toggle("play-title",t),r.title.style.opacity=s.titleOpacity*n,x==="player"&&r.deck.style.setProperty("--player-label-opacity",s.titleOpacity),r.deck.style.setProperty("--memory",S(s.memory)),r.deck.dataset.state=s.state;const o=e.progress*100;r.progress.firstElementChild.style.width=o+"%",r.progress.firstElementChild.classList.toggle("has-progress",o>.1),r.progress.setAttribute("aria-valuenow",Math.floor(o));const i=!e.bgm.paused;r.bgm.classList.toggle("playing",i),r.bgm.setAttribute("aria-label",i?"暂停背景音乐":"播放背景音乐")}const k=r.spectrum.getContext("2d"),M=new Int8Array(24).fill(-1);let Y;function ve(s){const e=x==="player"&&r.deck.classList.contains("has-frame");let t=e!==Y;for(let i=0;i<24;i++){const l=Math.round(s[i]*8);t||(t=l!==M[i]),M[i]=l}if(!t)return;Y=e;const{width:n,height:o}=r.spectrum;k.clearRect(0,0,n,o);for(let i=0;i<8;i++){k.fillStyle=e?"#3e452a":`rgb(${112+i*13},${183+i*9},${156+i*11})`;for(let l=0;l<24;l++)k.globalAlpha=i<M[l]?.9:.08,k.fillRect(l*10+2,o-(i+1)*10+2,6,6)}}async function ge(){const s=await fetch(new URL("media.json",document.baseURI));if(!s.ok)throw new Error("无法读取媒体配置。");const e=await s.json();if(e.discs.length!==8)throw new Error("媒体配置须有八张光盘。");let t=new _(r.scene);const n=new ee(e.discs.length),o=new se(e,w),i=$.has("debug");let l=!1,a=!1;const d=()=>o.unlock().catch(()=>w("浏览器未启用音频。")),p=()=>{l||(l=!0,r.welcome.hidden=!0,o.prepareVideo(n.id),e.bgm.file?o.toggleBgm().catch(()=>w("浏览器未启用音频。")):d())};function f(c){if(!l&&c!=="BGM_TOGGLE"&&p(),c==="BGM_TOGGLE")return l?o.toggleBgm().catch(()=>w("背景音乐无法播放")):p(),o.input(n.now),!0;const g=n.act(c);return g&&(o.input(n.now),(c==="LEFT"||c==="RIGHT"||n.state==="DraggingOut")&&!n.playing&&!o.videoAlpha&&o.prepareVideo(n.id),o.syncVideo(n),o.syncSfx(n,!0)),c==="RESET"&&o.reset(),g}window.dispatchAction=f,i&&(window.childhoodDebug={state:n,media:o,get renderer(){return t}});const h=new de(f,i?r.gesture:null);i&&r.debug.prepend(h.video),r.camera.onclick=async()=>{if(h.active){h.stop(),r.camera.textContent="开启摄像头",r.debug.hidden=!0;return}r.camera.disabled=!0;try{await h.start(),r.camera.textContent="关闭摄像头",r.debug.hidden=!i}catch{w("摄像头不可用。你仍可用键盘、鼠标或触屏。")}finally{r.camera.disabled=!1}},r.enter.onclick=p,r.mode.onclick=()=>W(x==="player"?"vcd":"player"),r.return.onclick=()=>f("DOWN"),r.reset.onclick=()=>f("RESET"),r.bgm.onclick=()=>f("BGM_TOGGLE"),r.fullscreen.onclick=H,W(x);const u={ArrowLeft:"LEFT",ArrowRight:"RIGHT",ArrowUp:"UP",ArrowDown:"DOWN",o:"OPEN",f:"FIST",r:"RESET",b:"BGM_TOGGLE",0:"RESET",Insert:"RESET",1:"UP",2:"OPEN",3:"FIST",4:"DOWN",5:"RESET"};window.addEventListener("keydown",c=>{if(c.repeat||c.ctrlKey||c.metaKey||c.altKey)return;if(c.key==="Escape"&&r.cabinet.classList.remove("immersive"),c.key==="F11"){c.preventDefault(),H();return}if(c.key===" "&&c.target instanceof HTMLButtonElement)return;const g=c.key===" "?n.state==="Showcase"?"FIST":"OPEN":u[c.key]||u[c.key.toLowerCase()];g&&(c.preventDefault(),f(g))});let m;r.scene.onpointerdown=c=>{!c.isPrimary||c.button!==0||(m={id:c.pointerId,x:c.clientX,y:c.clientY},r.scene.setPointerCapture(c.pointerId))},r.scene.onpointercancel=r.scene.onlostpointercapture=()=>{m=null},r.scene.onpointerup=c=>{if((m==null?void 0:m.id)!==c.pointerId)return;const g=c.clientX-m.x,b=c.clientY-m.y;if(m=null,Math.max(Math.abs(g),Math.abs(b))>28){f(Math.abs(g)>=Math.abs(b)?g<0?"RIGHT":"LEFT":b<0?"UP":"DOWN");return}const A=r.scene.getBoundingClientRect(),O=(c.clientX-A.left-A.width*.5)/A.height,K=x==="player"?.235*.59/q.height:.2;Math.abs(O)<K||["Showcase","Stopped","Ready"].includes(n.state)?f("CENTER"):f(O<0?"LEFT":"RIGHT")};const v=async()=>{const[c,g]=await Promise.all([U(e.frame),t.loadArtwork(e)]);c&&(r.frame.src=c.src,r.deck.classList.add("has-frame"),r.frame.hidden=x==="vcd");const b=[];g.length!==e.discs.length&&b.push(`光盘原图 ${g.length}/8`),c||b.push("播放器外框"),e.bgm.file||b.push("背景音乐"),D=b.length?"原素材待导入 · "+b.join(" / "):"",w(D,!0)};await v(),r.scene.addEventListener("webglcontextlost",c=>{c.preventDefault(),a=!0,t.destroy(),w("WebGL 连接中断，等待浏览器恢复。",!0)}),r.scene.addEventListener("webglcontextrestored",async()=>{try{t=new _(r.scene),await v(),a=!1}catch{w("无法恢复 WebGL。",!0)}});let y=performance.now();const T=y;let R;function C(c){const g=(c-y)/1e3,b=Math.min(.05,Math.max(0,g));y=c,n.tick((c-T)/1e3,b),o.tick(n,b),a||(t.filterVideo(o,n.now),o.updateVideoBlend(n,b,t.lastMediaVersion===o.videoVersion),t.render(x,n,o,Math.min(.12,g))),me(n,o),ve(o.bands),R=requestAnimationFrame(C)}R=requestAnimationFrame(C),window.addEventListener("pagehide",c=>{h.stop(),r.camera.textContent="开启摄像头",r.debug.hidden=!0,!c.persisted&&(cancelAnimationFrame(R),t.destroy(),o.destroy())})}ge().catch(s=>{console.error(s),r.welcome.hidden=!0,r.fatal.hidden=!1,r.fatal.textContent=s.message});
