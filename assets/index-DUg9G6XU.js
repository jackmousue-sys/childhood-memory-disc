(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))t(e);new MutationObserver(e=>{for(const o of e)if(o.type==="childList")for(const d of o.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&t(d)}).observe(document,{childList:!0,subtree:!0});function i(e){const o={};return e.integrity&&(o.integrity=e.integrity),e.referrerPolicy&&(o.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?o.credentials="include":e.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function t(e){if(e.ep)return;e.ep=!0;const o=i(e);fetch(e.href,o)}})();const Ve="modulepreload",ze=function(r,n){return new URL(r,n).href},ye={},Ue=function(n,i,t){let e=Promise.resolve();if(i&&i.length>0){let d=function(f){return Promise.all(f.map(s=>Promise.resolve(s).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};const a=document.getElementsByTagName("link"),p=document.querySelector("meta[property=csp-nonce]"),u=(p==null?void 0:p.nonce)||(p==null?void 0:p.getAttribute("nonce"));e=d(i.map(f=>{if(f=ze(f,t),f in ye)return;ye[f]=!0;const s=f.endsWith(".css"),h=s?'[rel="stylesheet"]':"";if(!!t)for(let w=a.length-1;w>=0;w--){const S=a[w];if(S.href===f&&(!s||S.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${f}"]${h}`))return;const x=document.createElement("link");if(x.rel=s?"stylesheet":Ve,s||(x.as="script"),x.crossOrigin="",x.href=f,u&&x.setAttribute("nonce",u),document.head.appendChild(x),s)return new Promise((w,S)=>{x.addEventListener("load",w),x.addEventListener("error",()=>S(new Error(`Unable to preload CSS for ${f}`)))})}))}function o(d){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=d,window.dispatchEvent(a),!a.defaultPrevented)throw d}return e.then(d=>{for(const a of d||[])a.status==="rejected"&&o(a.reason);return n().catch(o)})},qe={Idle:"SELECT",DraggingOut:"LOADING",Ready:"READY",Expanding:"DECODE",Showcase:"PLAY",Stopping:"PAUSE",Stopped:"PAUSE",Returning:"RETURN"},G=r=>Math.max(0,Math.min(1,r)),O=r=>G(r)**2*(3-2*G(r)),fe=(r,n,i)=>O((i-r)/(n-r));class Fe{constructor(n){this.count=n,this.now=0,this.reset()}reset(){Object.assign(this,{state:"Idle",id:0,old:0,direction:1,flipStart:-1/0,burst:-100,pull:0,zoom:1,speed:0,spin:0,orbit:0,memory:0,rear:0,opacity:0,revealStart:null,artworkFadeStart:null,playedId:-1})}get playing(){return this.state==="Expanding"||this.state==="Showcase"}get flip(){return G(this.now-this.flipStart)}get displayId(){return this.flip<.5?this.old:this.id}get titleOpacity(){return O(Math.abs(this.flip*2-1))}act(n,i){const t=this.state;if(n==="CENTER")return this.act(t==="Idle"?"UP":t==="Showcase"?"FIST":"OPEN");if(n==="RESET")this.reset();else if(["LEFT","RIGHT","SELECT"].includes(n)&&this.flip>=1){let e=n==="RIGHT"?1:-1;if(n==="SELECT"){if(!Number.isInteger(i)||i<0||i>=this.count||i===this.id)return!1;e=(i-this.id+this.count)%this.count,e>this.count/2&&(e-=this.count)}this.old=this.id,this.direction=e,this.id=(this.id+e+this.count)%this.count,this.flipStart=this.now}else if(n==="UP"&&t==="Idle")this.state="DraggingOut";else if(n==="OPEN"&&["Ready","Stopped"].includes(t))this.state="Expanding",this.burst=this.now;else if(n==="FIST"&&t==="Showcase")this.state="Stopping",this.burst=this.now;else if(n==="DOWN"&&["Ready","Stopped","Showcase"].includes(t))this.state="Returning";else return!1;return!0}tick(n,i){this.now=n;const t=this.state,e=this.playing,o=["Idle","Returning"].includes(t)?0:1;this.pull+=(o-this.pull)*i*5,this.zoom+=((e?1.65:1)-this.zoom)*i*4.5,this.speed+=((e?.9:0)-this.speed)*i*4,this.spin+=this.speed*i,this.orbit+=i*(t==="Idle"?.18:.06),t==="DraggingOut"&&this.pull>.99&&(this.state="Ready"),t==="Expanding"&&1.65-this.zoom<.015&&(this.state="Showcase"),t==="Stopping"&&this.zoom-1<.01&&this.speed<.015&&(this.state="Stopped"),t==="Returning"&&this.pull<.005&&this.zoom-1<.01&&Object.assign(this,{state:"Idle",pull:0,zoom:1,spin:0,speed:0}),this.memory=this.state==="Idle"?0:this.memory+((e?1:0)-this.memory)*i*(e?1.8:.65),e?(this.revealStart??(this.revealStart=n),(this.artworkFadeStart===null||this.playedId!==this.id)&&(this.artworkFadeStart=n),this.playedId=this.id,n-this.revealStart>=.5&&(this.rear=G(this.rear+i/2.5)),this.opacity=G((n-this.artworkFadeStart-2)/2.5)):(this.revealStart=this.artworkFadeStart=null,this.rear=G(this.rear-i/2),this.opacity=G(this.opacity-i/2))}}const Oe=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
vec4 TDOutputSwizzle(vec4 rgba){return rgba;}
uniform vec4 uVideo;
uniform int uArtworkMask;
uniform float uAspect;
uniform bool uLite;
uniform vec4 uStars[24];
uniform vec4 uSparkles[48];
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
    for (int j=0; j<(uLite ? 12 : 24); j++) {
        vec4 star = uStars[j];
        vec2 q = abs(floor((p-star.xy)*180.0+0.5));
        float size = abs(star.z);
        float dotShape = step(max(q.x,q.y),size*0.5);
        float crossShape = max(step(q.x,size*0.5)*step(q.y,size*2.0),step(q.y,size*0.5)*step(q.x,size*2.0));
        float shape = star.z > 0.0 ? crossShape : dotShape;
        color += vec3(1.0,0.83,0.53)*shape*star.w*0.85*mix(1.0,0.55,calmPlay)*mix(1.0,step(float(j),9.0),calmPlay);
    }
// Orbiting fine sparkles
    for(int i=0;i<(uLite ? 24 : 48);i++)
    {
        float f = float(i);
        vec3 source = uSparkles[i].xyz;
        vec2 offset = p-source.xy;
        float r2 = dot(offset,offset);
        // Below this cutoff the total halo is under 1e-9 on an 8-bit target.
        if (r2 > 0.003) continue;

        float sparkle =
            exp(-r2*180000.0);

        float glow =
            exp(-r2*6500.0);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint*
            (sparkle*0.8+glow*0.12)
            *source.z*mix(1.0,0.65,calmPlay)*mix(1.0,step(f,23.0),calmPlay);
    }

    
    // DREAM PARTICLE SYSTEM

    vec2 fxCenter = vec2(0.0,0.17);

    float age = uFX.x;
    float activity = clamp(uFX.y,0.0,1.0);
    float motion = clamp(uFX.z,0.0,1.0);

    // Candy fireworks
    if(age >= 0.0 && age < 2.2)
    {
        for(int j=0;j<(uLite ? 36 : 72);j++)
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
        for(int j=0;j<(uLite ? 12 : 24);j++)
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
    for(int j=0;j<(uLite ? 16 : 32);j++)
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
`,_e=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
vec4 TDOutputSwizzle(vec4 rgba){return rgba;}
uniform vec4 uVideo;
uniform int uArtworkMask;
uniform float uAspect;
uniform bool uLite;
uniform vec4 uStars[24];
uniform vec4 uSparkles[48];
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
    for (int j=0; j<(uLite ? 12 : 24); j++) {
        vec4 star = uStars[j];
        vec2 q = abs(floor((p-star.xy)*mix(180.0,235.0,calmPlay)+0.5));
        float size = abs(star.z);
        float dotShape = step(max(q.x,q.y),size*0.5);
        float crossShape = max(step(q.x,size*0.5)*step(q.y,size*2.0),step(q.y,size*0.5)*step(q.x,size*2.0));
        float shape = star.z > 0.0 ? crossShape : dotShape;
        color += vec3(1.0,0.83,0.53)*shape*star.w*0.85*mix(1.0,0.55,calmPlay)*mix(1.0,step(float(j),9.0),calmPlay);
    }
// Orbiting fine sparkles
    for(int i=0;i<(uLite ? 24 : 48);i++)
    {
        float f = float(i);
        vec3 source = uSparkles[i].xyz;
        vec2 offset = p-source.xy;
        float r2 = dot(offset,offset);
        // Below this cutoff the total halo is under 1e-9 on an 8-bit target.
        if (r2 > 0.003) continue;

        float sparkle =
            exp(-r2*180000.0);

        float glow =
            exp(-r2*6500.0);

        vec3 tint = 0.65+0.35*cos(
            f+vec3(0.0,2.1,4.2));

        color += tint*
            (sparkle*0.8+glow*0.12)
            *source.z*mix(1.0,0.65,calmPlay)*mix(1.0,step(f,23.0),calmPlay);
    }

    
    // DREAM PARTICLE SYSTEM

    vec2 fxCenter = vec2(0.0,0.11-0.04*playLayout43);

    float age = uFX.x;
    float activity = clamp(uFX.y,0.0,1.0);
    float motion = clamp(uFX.z,0.0,1.0);

    // Candy fireworks
    if(age >= 0.0 && age < 2.2)
    {
        for(int j=0;j<(uLite ? 36 : 72);j++)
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
        for(int j=0;j<(uLite ? 12 : 24);j++)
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
    for(int j=0;j<(uLite ? 16 : 32);j++)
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
`,Ge=`#version 300 es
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
`,he=r=>new URL("assets/"+r,document.baseURI).href,ne={left:.032297,bottom:.268863,width:.935406,height:.600425},je=matchMedia("(any-pointer: coarse)").matches||navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=1024;function Y(r,n="auto"){return new Promise((i,t)=>{const e=new Image;e.decoding="async",e.fetchPriority=n;const o=a=>{clearTimeout(d),e.onload=e.onerror=null,a?(e.removeAttribute("src"),t(new Error(a+" · "+r))):i(e)},d=setTimeout(()=>o("图片请求超时"),18e3);e.onload=()=>o(),e.onerror=()=>o("图片无法解码或下载"),e.src=he(r)})}async function We(r,n,i,t){const e=r.discs[n].art,o=e.replace(/\.png$/i,"");try{return await Y(`web/${o}-${i?"lite":"full"}.webp`,t)}catch{const[d,a]=await Promise.all([Y(e,t),Y(r.overlay,t).catch(()=>null)]),p=document.createElement("canvas");p.width=i?720:1221,p.height=i?636:1079;const{width:u,height:f}=p,s=p.getContext("2d");if(s.drawImage(d,0,0,u,f),a){s.globalCompositeOperation="source-atop",s.globalAlpha=.45;const h=u/1.2,m=f/1.5933;s.drawImage(a,(u-h)/2,(f-m)/2,h,m)}return p}}const Be=`#version 300 es
out vec3 vUV;
void main(){
  vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  vUV=vec3(q,0.0);
  gl_Position=vec4(q*2.0-1.0,0.0,1.0);
}`,Ae=r=>r-Math.floor(r),B=Math.fround,ee=(r,n)=>Ae(B(B(Math.sin(B(B(r*127.1)+B(n*311.7))))*B(43758.5453))),xe=Array.from({length:48},(r,n)=>.3+ee(n,2)*.16),Ne=Array.from({length:24},(r,n)=>({lifeRate:.12+ee(n,8)*.09,size:(1+Math.floor(ee(n,3)*2))*(ee(n,6)>=.65?1:-1),x:Math.cos(n*2.399),y:Math.sin(n*2.399)}));class Xe{constructor(n,i,t){var d;const e=n.getContext("webgl2",{alpha:!1,antialias:!1,preserveDrawingBuffer:!1});if(!e)throw new Error("此浏览器需要 WebGL 2.0 来显示光盘。");if(this.gl=e,this.canvas=n,this.canvasSize=n.getBoundingClientRect(),this.compact=t,this.kind=t?"WebGL 2 / Lite":"WebGL 2",this.artWidth=t?720:1221,this.artHeight=t?636:1079,this.textureBytes=this.artWidth*this.artHeight*i*4,this.limits={texture:e.getParameter(e.MAX_TEXTURE_SIZE),layers:e.getParameter(e.MAX_ARRAY_TEXTURE_LAYERS),fragmentHighp:(d=e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT))==null?void 0:d.precision},this.limits.texture<this.artWidth||this.limits.layers<i)throw new Error("WebGL 纹理尺寸或层数不足");this.programs={};for(const[a,p]of Object.entries({player:Oe,vcd:_e,filter:Ge})){const u=e.createProgram(),f=[[e.VERTEX_SHADER,Be],[e.FRAGMENT_SHADER,p]].map(([s,h])=>{const m=e.createShader(s);if(e.shaderSource(m,h),e.compileShader(m),!e.getShaderParameter(m,e.COMPILE_STATUS))throw new Error(a+": "+e.getShaderInfoLog(m));return e.attachShader(u,m),m});if(e.linkProgram(u),!e.getProgramParameter(u,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(u));for(const s of f)e.detachShader(u,s),e.deleteShader(s);this.programs[a]={program:u,uniforms:new Map}}this.artwork=this.texture(e.TEXTURE_2D_ARRAY,1),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA8,this.artWidth,this.artHeight,i);const o=e.getError();if(o!==e.NO_ERROR)throw new Error("WebGL 纹理分配失败 · "+o);this.staging=document.createElement("canvas"),this.staging.width=this.artWidth,this.staging.height=this.artHeight,this.stagingContext=this.staging.getContext("2d",{willReadFrequently:!0}),this.stagingContext.setTransform(1,0,0,-1,0,this.artHeight),this.video=this.texture(e.TEXTURE_2D,0),this.filtered=this.texture(e.TEXTURE_2D,0),this.fbo=e.createFramebuffer(),this.artworkMask=0,this.quality=t?.8:1,this.avgFrame=1/60,this.lastVideoTime=-1,this.lastMediaVersion=-1,this.stars=new Float32Array(96),this.sparkles=new Float32Array(192),this.discOrder=Int32Array.from({length:9},(a,p)=>p);for(const a of[this.video,this.filtered])e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));typeof ResizeObserver=="function"?(this.resizeObserver=new ResizeObserver(([a])=>{this.canvasSize=a.contentRect}),this.resizeObserver.observe(n)):(this.resize=()=>{this.canvasSize=n.getBoundingClientRect()},window.addEventListener("resize",this.resize))}texture(n,i){const t=this.gl,e=t.createTexture();t.activeTexture(t.TEXTURE0+i),t.bindTexture(n,e);for(const o of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(n,o,t.LINEAR);for(const o of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(n,o,t.CLAMP_TO_EDGE);return e}uploadArtwork(n,i){const{gl:t,artWidth:e,artHeight:o,stagingContext:d}=this;d.clearRect(0,0,e,o),d.drawImage(i,0,0,e,o),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D_ARRAY,this.artwork),t.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,n,e,o,1,t.RGBA,t.UNSIGNED_BYTE,d.getImageData(0,0,e,o).data);const a=t.getError();if(a!==t.NO_ERROR)throw new Error("WebGL 光盘上传失败 · "+a);this.artworkMask|=1<<n}use(n){this.active=this.programs[n],this.gl.useProgram(this.active.program)}uniform(n,i,...t){const{uniforms:e,program:o}=this.active;e.has(n)||e.set(n,this.gl.getUniformLocation(o,n)),this.gl["uniform"+i](e.get(n),...t)}filterVideo(n,i){var f;const t=this.gl,e=n.video;if(e.readyState<2||e.seeking||!e.videoWidth||!e.videoHeight||e.paused&&!n.videoAlpha||e.currentTime===this.lastVideoTime&&n.videoVersion===this.lastMediaVersion)return;const o=(f=e.getVideoPlaybackQuality)==null?void 0:f.call(e).totalVideoFrames;if(n.videoVersion===this.lastMediaVersion&&o>0&&o===this.lastVideoFrames&&Math.abs(e.currentTime-this.lastVideoTime)<.12)return;t.activeTexture(t.TEXTURE0);const d=Math.min(1,(this.compact?640:960)/Math.max(e.videoWidth,e.videoHeight)),a=Math.round(e.videoWidth*d),p=Math.round(e.videoHeight*d);(a!==this.filterWidth||p!==this.filterHeight)&&(this.filterWidth=a,this.filterHeight=p,t.bindTexture(t.TEXTURE_2D,this.filtered),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,a,p,0,t.RGBA,t.UNSIGNED_BYTE,null)),t.bindTexture(t.TEXTURE_2D,this.video),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1);const u=t.getError();if(u!==t.NO_ERROR)throw new Error("WebGL 视频纹理上传失败 · "+u);t.bindFramebuffer(t.FRAMEBUFFER,this.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.filtered,0),t.viewport(0,0,a,p),this.use("filter"),this.uniform("videoInput","1i",0),this.uniform("uFilter","4f",i,.55,.35,.025),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),this.lastVideoTime=e.currentTime,this.lastMediaVersion=n.videoVersion,this.lastVideoFrames=o}setParticles(n,i,t){const{now:e,pull:o,zoom:d}=i,a=n==="player",p=a?0:fe(1,1.65,d),u=(a?.14:.08)+Math.sin(e*1.4)*.018*(1-o)-.04*p,f=.235*d*(1+.12*o)*(1-.15*p);for(let s=0;s<(t?12:24);s++){const h=Ne[s],m=s*4,x=Ae(e*h.lifeRate+s*.618);this.stars[m]=h.x*f+Math.sin(x*4+s)*.025,this.stars[m+1]=u+h.y*f-x*.4,this.stars[m+2]=h.size,this.stars[m+3]=Math.sin(x*Math.PI)*(.18+o*.82)}for(let s=0;s<(t?24:48);s++){const h=s*2.399+e*.28,m=s*4;this.sparkles[m]=Math.cos(h)*xe[s],this.sparkles[m+1]=Math.sin(h)*xe[s]*.8,this.sparkles[m+2]=.5+.5*Math.sin(e*1.8+s)}this.uniform("uStars[0]","4fv",this.stars),this.uniform("uSparkles[0]","4fv",this.sparkles)}render(n,i,t,e){const{gl:o,canvas:d}=this;this.avgFrame+=(e-this.avgFrame)*.025,this.avgFrame>.036?this.quality=Math.max(.48,this.quality-Math.min(.065,(this.avgFrame-.03)*.85)):this.avgFrame<.022&&(this.quality=Math.min(this.compact?.9:1,this.quality+.001));const a=Math.min(this.compact?1.2:1.6,devicePixelRatio)*this.quality,{width:p,height:u}=this.canvasSize,f=Math.max(2,Math.round(p*a/4)*4),s=Math.max(2,Math.round(u*a/4)*4);if((d.width!==f||d.height!==s)&&(d.width=f,d.height=s),o.viewport(0,0,f,s),this.use(n),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,this.filtered),this.uniform("videoInput","1i",0),this.uniform("artworkInput","1i",1),this.uniform("uArtworkMask","1i",this.artworkMask),n==="player"){const{left:w,bottom:S,width:D,height:k}=ne;this.uniform("uAspect","1f",1280/720),this.uniform("uPlayerWindow","4f",w,S,D,k)}else this.uniform("uAspect","1f",p/Math.max(u,1));this.uniform("uVideoAspect","1f",t.video.videoWidth/t.video.videoHeight||16/9),this.uniform("uTime","1f",i.now),this.uniform("uMemory","1f",i.memory);const h=this.avgFrame>(this.compact?.025:.05);this.uniform("uLite","1i",h?1:0),this.setParticles(n,i,h),this.uniform("uMotion","4f",i.pull,i.zoom,i.spin,i.orbit),this.uniform("uControl","4f",i.id,i.flip,i.old,i.direction);const m=i.flip,x=i.direction*(1-m*m*(3-2*m));if(this.discOrder.sort((w,S)=>Math.abs(S-4+x)-Math.abs(w-4+x)||w-S),this.uniform("uDiscOrder[0]","1iv",this.discOrder),this.uniform("uFX","4f",i.now-i.burst,i.speed/.9,i.pull,i.rear),this.uniform("uVideo","4f",t.videoAlpha,.95,.4,i.opacity),o.drawArrays(o.TRIANGLES,0,3),this.lastCheckedMode!==n){const w=o.getError();if(w!==o.NO_ERROR)throw new Error("WebGL 首帧绘制失败 · "+w);this.lastCheckedMode=n}}destroy(){var i;(i=this.resizeObserver)==null||i.disconnect(),this.resize&&window.removeEventListener("resize",this.resize),this.staging.width=this.staging.height=1;const{gl:n}=this;for(const{program:t}of Object.values(this.programs))n.deleteProgram(t);for(const t of[this.video,this.filtered,this.artwork])n.deleteTexture(t);n.deleteFramebuffer(this.fbo)}}const He=(r,n,i)=>r+(n-r)*i;function Ie(r,n,i,t){const e=r==="player",o=e?ne:{left:0,bottom:0,width:1,height:1},d=t*(e?.59:.85)/o.height,a=i*(.5-o.left)/o.width,p=t*(o.bottom+o.height-.5)/o.height,{now:u,pull:f,zoom:s,rear:h,spin:m}=n,x=O(n.flip),w=n.direction*(1-x),S=Math.sin(u*1.4)*.018,D=[];for(let k=-4;k<=4;k++){const V=k+w,T=Math.abs(V),U=1-O((T-(e?3:2))/.8);if(!U)continue;const q=(n.id+k+n.count)%n.count,g=1-O(T),I=V*1.7,P=1-g;let A=e?1-T*.045:Math.max(.35,1-T*.16);A*=1+Math.sin(u*.85+I)*.018*P,A=He(A*(1-f*.3),s*(1+f*.12),g);const z=V*(e?.35:.25)+(Math.sin(u*.65+I)*.008+Math.sign(V)*f*.035)*P;let ie=(e?.14:.08)-T*.015+S+(Math.sin(u*1.1+I)*.026-f*.2-1.5*O(h))*P-S*f*g;if(!e){const oe=O((s-1)/.65);ie+=.045*f*g*(1-O((s-1)/.55))+oe*(.06-.1*g),A*=1-.15*oe*g}const Q=!e&&(k===0||k===-n.direction)?Math.max(.035,Math.abs(Math.cos(x*Math.PI))):1,j=A*.235*d;D.push({id:q,d:T,focus:g,slot:k,x:a+z*d,y:p-ie*d,radius:j,rx:j*Q*Math.max(.8,1-T*.02*P),alpha:U*(1-O(h)*P)*(1-.6*O(n.opacity)*g),angle:Math.sin(u*.35+q*1.7)*.12+m*f*g+q*Math.PI/4})}return D.sort((k,V)=>V.d-k.d||k.slot-V.slot)}function $e(r,n,i,t,e,o){const d=Math.max(e/i,o/t);r.drawImage(n,(e-i*d)/2,(o-t*d)/2,i*d,t*d)}class Ye{constructor(n){const i=n.getContext("2d",{alpha:!1});if(!i)throw new Error("浏览器未提供可用的二维画布");this.canvas=n,this.ctx=i,this.kind="Canvas 2D",this.artwork=new Map,this.artworkMask=0,this.textureBytes=0,this.lastMediaVersion=-1,this.canvasSize=n.getBoundingClientRect(),this.resize=()=>{this.canvasSize=n.getBoundingClientRect()},typeof ResizeObserver=="function"?(this.observer=new ResizeObserver(this.resize),this.observer.observe(n)):window.addEventListener("resize",this.resize)}uploadArtwork(n,i){const t=[10,24,64].map(e=>{const o=document.createElement("canvas");return o.width=o.height=e,o.getContext("2d").drawImage(i,0,0,e,e),o});this.artwork.set(n,{image:i,layers:t}),this.artworkMask|=1<<n,this.textureBytes+=i.width*i.height*4}filterVideo(n){this.lastMediaVersion=n.video.readyState>=2&&n.video.videoWidth?n.videoVersion:-1}render(n,i,t){const{width:e,height:o}=this.canvasSize;if(!e||!o)return;const{canvas:d,ctx:a}=this,p=Math.min(1,960/e),u=Math.round(e*p),f=Math.round(o*p);if(d.width!==u||d.height!==f){d.width=u,d.height=f;const s=a.createRadialGradient(u*.49,f*.45,f*.1,u*.49,f*.45,u*.62);s.addColorStop(0,"#523348"),s.addColorStop(.7,"#211830"),s.addColorStop(1,"#15101d"),this.glow=s}if(a.fillStyle=this.glow,a.fillRect(0,0,u,f),t.videoAlpha&&this.lastMediaVersion===t.videoVersion){const{video:s}=t;a.globalAlpha=t.videoAlpha*.75;try{$e(a,s,s.videoWidth,s.videoHeight,u,f)}catch{}a.globalAlpha=1}for(const s of Ie(n,i,u,f)){const h=this.artwork.get(s.id);if(!h||s.alpha<.015)continue;a.save(),a.translate(s.x,s.y),a.scale(s.rx/s.radius,1);const m=s.radius;a.globalAlpha=s.alpha,a.shadowColor=s.focus>.5?"#f8b7b3":"#9381be",a.shadowBlur=8,a.strokeStyle="#ddafc6",a.lineWidth=1.5,a.beginPath(),a.arc(0,0,m,0,Math.PI*2),a.stroke(),a.shadowBlur=0,a.moveTo(m*.118,0),a.arc(0,0,m*.118,0,Math.PI*2),a.clip("evenodd"),a.rotate(s.angle),a.imageSmoothingEnabled=s.d<.5;const x=a.imageSmoothingEnabled?h.image:h.layers[s.d>2.5?0:s.d>1.5?1:2];a.drawImage(x,-m*1.13,-m,m*2.26,m*2),a.restore()}for(let s=0;s<18;s++){const h=s*2.399+i.now*.1,m=(s*.53+i.now*.14)%1;a.globalAlpha=Math.sin(m*Math.PI)*(i.playing?.37:.25),a.fillStyle=s%2?"#afd9cd":"#f5bdcb",a.fillRect(u/2+Math.cos(h)*u*.28*m,f*.42+Math.sin(h)*f*.39*m,2,2)}a.globalAlpha=1}destroy(){var n;(n=this.observer)==null||n.disconnect(),window.removeEventListener("resize",this.resize),this.artwork.clear()}}const R=r=>document.getElementById(r);function we(r){try{return localStorage.getItem(r)}catch{return null}}function le(r){try{localStorage.setItem(r,"1")}catch{}}function Ke({enter:r,dispatch:n,state:i,media:t}){const e=R("guide-dialog"),o=R("instructions"),d=R("credits"),a=R("rotate-tip"),p=R("touch-controls"),u=R("state-tip"),f=[...p.querySelectorAll("button")];let s,h,m,x,w,S,D;const k={Idle:"左右切换，选择你的童年记忆。",Ready:"点击光盘或展开手掌，开启记忆。",Showcase:"享受记忆，向下滑动或点击放回按钮退出。",Stopped:"再次播放，或将光盘放回。",Returning:"正在归位。"};function V(g){e.hasAttribute("open")||(w=g,x=document.activeElement,R("guide-start").hidden=!g,R("guide-skip").textContent=g?"跳过":"关闭",typeof e.showModal=="function"?e.showModal():(e.setAttribute("open",""),R("guide-skip").focus()))}function T(){o.parentElement===e&&d.before(o),o.classList.remove("guide-in-dialog"),e.classList.remove("show-full")}function U(g=!1){w&&le("childhood-guide-viewed"),w=!1,T(),e.open&&typeof e.close=="function"?e.close():e.removeAttribute("open"),g&&!r.disabled?r.click():x instanceof HTMLElement&&x!==document.body&&x.focus({preventScroll:!0})}R("help").onclick=()=>V(!1),R("guide-start").onclick=()=>U(!0),R("guide-skip").onclick=()=>U(),R("guide-full").onclick=()=>{document.fullscreenElement||R("cabinet").classList.contains("immersive")?(w&&le("childhood-guide-viewed"),e.append(o),o.classList.add("guide-in-dialog"),e.classList.add("show-full"),o.focus()):(U(),o.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}),o.focus({preventScroll:!0}))},e.oncancel=g=>{g.preventDefault(),U()},e.addEventListener("keydown",g=>{g.key==="Escape"&&typeof e.showModal!="function"&&(g.preventDefault(),U())}),a.hidden=!!we("childhood-rotate-dismissed"),R("rotate-dismiss").onclick=()=>{a.hidden=!0,le("childhood-rotate-dismissed")};for(const g of f)g.onclick=()=>n(g.dataset.action);function q(){p.classList.remove("controls-idle"),clearTimeout(D),D=setTimeout(()=>p.classList.add("controls-idle"),3600)}return R("cabinet").addEventListener("pointerdown",g=>{g.pointerType==="touch"&&q()},{passive:!0,capture:!0}),document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||T(),q()}),we("childhood-guide-viewed")||V(!0),fetch(new URL("credits.json",document.baseURI)).then(g=>{if(!g.ok)throw new Error("制作人员配置不可用");return g.json()}).then(g=>{R("credit-school").textContent=g.school,R("credit-program").textContent=g.program;const I=R("credit-members");for(const P of g.members){const A=document.createElement("dt"),z=document.createElement("dd");A.textContent=P.name,z.textContent=P.role,I.append(A,z)}}).catch(()=>{R("credit-members").textContent="［成员姓名及分工待填写］"}),()=>{const g=i.state,I=i.flip>=1,P=!t.bgm.paused;if(s!==g){const A=k[g]||"";u.textContent=A,u.classList.toggle("visible",!!A),clearTimeout(S),S=setTimeout(()=>u.classList.remove("visible"),3200),q()}if(s!==g||h!==I||m!==P){const A={LEFT:I,RIGHT:I,UP:g==="Idle",DISC_PLAY:["Ready","Showcase","Stopped"].includes(g),DOWN:["Ready","Showcase","Stopped"].includes(g),BGM_TOGGLE:!0};for(const z of f)z.disabled=!A[z.dataset.action];R("disc-play").textContent=g==="Showcase"?"停止旋转":"播放光盘",R("touch-bgm").textContent=P?"暂停音乐":"播放音乐",s=g,h=I,m=P}}}function be(r,n,i="none"){const t=new Audio;return t.loop=n,t.preload=i,r&&(t.src=he(r)),t}class Je{constructor(n,i,t=()=>{}){this.config=n,this.warn=i,this.record=t,this.video=document.createElement("video"),this.video.loop=this.video.muted=this.video.defaultMuted=this.video.playsInline=!0,this.video.setAttribute("playsinline",""),this.video.setAttribute("webkit-playsinline",""),this.video.preload="metadata",this.videoAlpha=0,this.videoVersion=0,this.bgm=be(n.bgm.file,!0,"metadata"),this.sfx=n.discs.flatMap((e,o)=>e.sfx.map(d=>this.track(d,!0,o))),this.voices=n.idle.map(e=>this.track(e,!1,-1)),this.lastInput=0,this.idleIndex=0,this.bands=new Float32Array(24),this.videoId=-1,this.video.addEventListener("error",()=>{var e,o;this.video.hasAttribute("src")&&(t(`视频错误 · ${this.videoId+1} · ${(e=this.video.error)==null?void 0:e.code} ${((o=this.video.error)==null?void 0:o.message)||""}`),this.warn("记忆视频无法加载，可放回后重试。"))})}track(n,i,t){return{el:be(n.file,i),file:n.file,volume:n.volume,disc:t,fade:0,active:!1}}connect(n,i){const t=this.context.createGain();return t.gain.value=i,this.context.createMediaElementSource(n).connect(t),t.connect(this.analyser),t}async unlock(){if(!this.context){const n=window.AudioContext||window.webkitAudioContext;if(!n)return;this.context=new n,this.analyser=this.context.createAnalyser(),this.analyser.fftSize=2048,this.analyser.smoothingTimeConstant=.55,this.analyser.connect(this.context.destination),this.frequency=new Uint8Array(this.analyser.frequencyBinCount),this.connect(this.bgm,this.config.bgm.volume);for(const i of this.sfx)i.gain=this.connect(i.el,0);for(const i of this.voices)i.gain=this.connect(i.el,i.volume)}this.context.state!=="running"&&await this.context.resume()}play(n,i){return n.play().catch(t=>{t.name!=="AbortError"&&(this.record(i+" · "+t.name+" · "+t.message),this.warn(i))})}async toggleBgm(){if(!this.config.bgm.file){this.warn("等待导入原背景音乐");return}this.bgm.paused?await Promise.all([this.unlock(),this.play(this.bgm,"背景音乐无法播放")]):this.bgm.pause()}input(n){this.lastInput=n;for(const{el:i}of this.voices)i.pause()}clearVideo(){this.video.pause(),this.video.hasAttribute("src")&&(this.video.removeAttribute("src"),this.video.load()),this.video.preload="metadata",this.videoAlpha=0,this.videoId=-1,this.videoStarted=!1}prepareVideo(n){if(this.videoId===n)return;for(const t of this.sfx)t.el.preload=t.disc===n?"auto":"none";this.clearVideo(),this.videoId=n,this.videoVersion++;const i=this.config.discs[n].video;if(i){const t=new URL(he(i));this.config.videoRevision&&t.searchParams.set("v",this.config.videoRevision),this.video.src=t.href}}syncVideo({playing:n,id:i}){const t=n&&(!this.wasPlaying||this.videoId!==i);this.wasPlaying=n,t&&(this.prepareVideo(i),this.video.hasAttribute("src")&&(this.video.currentTime>0&&(this.video.currentTime=0),this.videoStarted=!0,this.video.preload="auto",this.play(this.video,"记忆视频无法加载")))}syncSfx({playing:n,id:i},t=!1){for(const e of this.sfx){if(e.active=n&&e.disc===i,!e.active){e.blocked=!1;continue}!this.context||!t&&this.context.state!=="running"||e.pending||!e.el.paused||!t&&e.blocked||(e.el.currentTime=0,e.pending=!0,e.el.play().then(()=>{e.blocked=!1}).catch(o=>{e.blocked=e.active,e.active&&o.name!=="AbortError"&&this.warn("独立音效无法加载")}).finally(()=>{e.pending=!1}))}}updateVideoBlend({playing:n,state:i},t,e){if(i==="Idle")return;const o=n&&e&&!this.video.error;this.videoAlpha=G(this.videoAlpha+t*(o?1/1.5:-1/2)),!n&&!this.videoAlpha&&this.videoStarted&&this.clearVideo()}reset(){this.clearVideo(),this.wasPlaying=!1;for(const n of this.sfx)n.el.pause(),n.active=!1,n.blocked=!1,n.fade=0,n.gain&&(n.gain.gain.value=0)}tick(n,i){var d;const{now:t}=n;if(this.syncVideo(n),n.state==="Idle"){if(this.lastInput=Math.min(this.lastInput,t),this.lastState&&this.lastState!=="Idle"&&this.clearVideo(),((d=this.context)==null?void 0:d.state)==="running"&&this.voices.length&&t-this.lastInput>=this.config.idleInterval){const a=this.voices[this.idleIndex++%this.voices.length];this.input(t),a.el.currentTime=0,this.play(a.el,"待机语音无法播放")}}else this.lastInput=t;if(this.lastState=n.state,!this.analyser)return;this.syncSfx(n);for(const a of this.sfx){const p=a.active&&!a.el.paused&&a.el.readyState>=2;a.fade=G(a.fade+i*(p?1/.8:-1/1.2)),a.gain.gain.value=a.volume*O(a.fade),!a.active&&a.fade===0&&!a.el.paused&&a.el.pause()}this.analyser.getByteFrequencyData(this.frequency);const e=this.frequency,o=this.context.sampleRate/this.analyser.fftSize;for(let a=0;a<24;a++){const p=Math.floor(50*280**(a/24)/o),u=Math.min(e.length,Math.max(p+1,Math.floor(50*280**((a+1)/24)/o)));let f=0;for(let h=p;h<u;h++)f+=e[h]**2;const s=u>p?Math.sqrt(f/(u-p))/255:0;this.bands[a]+=(s-this.bands[a])*Math.min(1,i*(s>this.bands[a]?20:7))}}get progress(){return this.bgm.duration>0&&Number.isFinite(this.bgm.duration)?this.bgm.currentTime/this.bgm.duration:0}destroy(){var n;this.reset();for(const i of[this.bgm,...this.voices.map(({el:t})=>t),...this.sfx.map(({el:t})=>t)])i.pause(),i.removeAttribute("src"),i.load();(n=this.context)==null||n.close().catch(()=>{})}}const Pe=r=>document.getElementById(r),N=new URLSearchParams(location.search),c=Object.fromEntries(["cabinet","deck","scene","frame","status","number","title","spectrum","bgm","progress","welcome","enter","fatal","mode","return","reset","camera","fullscreen","message","debug","gesture","screen","loading","loading-text","retry","diagnostics","diagnostic-log","diagnostic-copy","retry-renderer"].map(r=>[r,Pe(r)]));let M=N.get("mode")==="vcd"?"vcd":"player",Ee,Qe="";const{left:ke,bottom:Re,width:Ze,height:et}=ne;c.deck.style.setProperty("--player-window-inset",[1-Re-et,1-ke-Ze,Re,ke].map(r=>`${r*100}%`).join(" "));if(!CSS.supports("font-size","1cqw")){const r=()=>c.deck.style.setProperty("--deck-unit",c.deck.clientWidth/100+"px");typeof ResizeObserver=="function"?new ResizeObserver(r).observe(c.deck):(window.addEventListener("resize",r),window.addEventListener("orientationchange",r)),r()}function $(r,n=!1){clearTimeout(Ee),c.message.textContent=r,c.message.hidden=!r,n||(Ee=setTimeout(()=>$(Qe,!0),4e3))}function Se(r){M=r,c.deck.classList.toggle("player",M==="player"),c.deck.classList.toggle("vcd",M==="vcd"),c.frame.hidden=M==="vcd"||!c.deck.classList.contains("has-frame"),c.mode.textContent=M==="player"?"4:3 VCD":"16:9 PLAYER",c.mode.setAttribute("aria-label","切换至 "+c.mode.textContent)}async function Te(){if(document.fullscreenElement)await document.exitFullscreen();else if(c.cabinet.classList.contains("immersive"))c.cabinet.classList.remove("immersive");else try{if(!c.cabinet.requestFullscreen)throw new Error;await c.cabinet.requestFullscreen()}catch{c.cabinet.classList.add("immersive")}}const te=r=>String(r).padStart(2,"0");function ce(r,n){r.textContent!==n&&(r.textContent=n)}function tt(r,n){ce(c.status,`${te(r.displayId+1)}/${te(r.count)}  ${qe[r.state]}`),ce(c.number,"NO. "+te(r.displayId+1)),ce(c.title,n.config.discs[r.displayId].title);const i=M==="vcd"&&r.memory>.5,t=M==="player"?1:i?fe(.52,.95,r.memory):1-fe(.05,.48,r.memory);c.title.classList.toggle("play-title",i),c.title.style.opacity=r.titleOpacity*t,M==="player"&&c.deck.style.setProperty("--player-label-opacity",r.titleOpacity),c.deck.style.setProperty("--memory",O(r.memory)),c.deck.dataset.state=r.state;const e=n.progress*100;c.progress.firstElementChild.style.width=e+"%",c.progress.firstElementChild.classList.toggle("has-progress",e>.1),c.progress.setAttribute("aria-valuenow",Math.floor(e));const o=!n.bgm.paused;c.bgm.classList.toggle("playing",o),c.bgm.setAttribute("aria-label",o?"暂停背景音乐":"播放背景音乐")}const H=c.spectrum.getContext("2d"),de=new Int8Array(24).fill(-1);let Me;function nt(r){if(!H)return;const n=M==="player"&&c.deck.classList.contains("has-frame");let i=n!==Me;for(let o=0;o<24;o++){const d=Math.round(r[o]*8);i||(i=d!==de[o]),de[o]=d}if(!i)return;Me=n;const{width:t,height:e}=c.spectrum;H.clearRect(0,0,t,e);for(let o=0;o<8;o++){H.fillStyle=n?"#3e452a":`rgb(${112+o*13},${183+o*9},${156+o*11})`;for(let d=0;d<24;d++)H.globalAlpha=o<de[d]?.9:.08,H.fillRect(d*10+2,e-(o+1)*10+2,6,6)}}const K=[],J=N.has("diagnostic")||N.has("debug");c.diagnostics.hidden=!J;c.diagnostics.open=J;function C(r){K.push(`${Math.round(performance.now())} ms · ${String(r).slice(0,1600)}`),K.length>28&&K.shift(),J&&console.info("[Childhood]",r)}window.addEventListener("error",r=>{r.message&&C(r.message)});window.addEventListener("unhandledrejection",r=>{var n;return C(((n=r.reason)==null?void 0:n.message)||r.reason)});async function it(){const r=new AbortController,n=setTimeout(()=>r.abort(),12e3);let i;try{const l=await fetch(new URL("media.json",document.baseURI),{signal:r.signal});if(!l.ok)throw new Error("媒体配置请求失败 · HTTP "+l.status);if(i=await l.json(),i.discs.length!==8)throw new Error("媒体配置须有八张光盘。")}finally{clearTimeout(n)}const t=new Fe(i.discs.length),e=new Je(i,$,C);e.video.className="memory-source",e.video.setAttribute("aria-hidden","true"),c.screen.append(e.video);const o=je||N.get("quality")==="lite",d=N.has("debug");let a=!1,p=!1,u=!1,f=!1,s,h,m,x=0,w=!1,S,D=new Map;const k=new Set;function V(){var l,y;return["CHILDHOOD renderer diagnostics",navigator.userAgent,`${screen.width} × ${screen.height} · DPR ${devicePixelRatio} · ${M}`,(s==null?void 0:s.kind)||"未初始化",s!=null&&s.limits?"WebGL limits "+JSON.stringify(s.limits):"",`光盘纹理 ${((l=s==null?void 0:s.artworkMask)==null?void 0:l.toString(2))||"0"} · 估算图层 ${Math.round(((s==null?void 0:s.textureBytes)||0)/1048576*10)/10} MiB`,`画布 ${c.scene.width} × ${c.scene.height} · ${t.state} · NO.${t.id+1}`,`视频 readyState=${e.video.readyState} · ${e.video.videoWidth}×${e.video.videoHeight} · error=${((y=e.video.error)==null?void 0:y.code)||0}`,...K].filter(Boolean).join(`
`)}c["diagnostic-copy"].onclick=async()=>{const l=V();c["diagnostic-log"].textContent=l;try{await navigator.clipboard.writeText(l),c["diagnostic-copy"].textContent="已复制"}catch{const y=window.getSelection(),v=document.createRange();v.selectNodeContents(c["diagnostic-log"]),y.removeAllRanges(),y.addRange(v),c["diagnostic-copy"].textContent="已选中，可手动复制"}};function T(l="",y=!1){c.loading.hidden=!l,c["loading-text"].textContent=l,c.retry.hidden=!y}function U(l,y){var L;clearTimeout(m),y&&C(y),s==null||s.destroy(),s=null,D=new Map,k.clear();const v=c.scene.cloneNode(!1);v.width=300,v.height=150,c.scene.replaceWith(v),c.scene=v;try{s=l?new Ye(v):new Xe(v,i.discs.length,o)}catch(E){if(l)throw E;try{const b=v.getContext("webgl2");(L=b==null?void 0:b.getExtension("WEBGL_lose_context"))==null||L.loseContext()}catch{}return s=null,U(!0,E.message)}C("渲染路径 · "+s.kind),s.kind!=="Canvas 2D"&&v.addEventListener("webglcontextlost",E=>{E.preventDefault(),!f&&v===c.scene&&q("WebGL context lost")}),D.clear()}async function q(l,y=!1){try{U(!y,l),T("正在恢复画面 / Restoring picture"),await A()}catch(v){C(v.message),T("画面恢复失败 / Picture unavailable",!0)}}c["retry-renderer"].onclick=()=>q("手动检测 WebGL",!0);function g(l,y="low"){const v=s;if(v.artworkMask&1<<l||k.has(l))return Promise.resolve();if(D.has(l))return D.get(l);const L=D,E=o||v.kind==="Canvas 2D",b=We(i,l,E,y).then(X=>{if(!(f||s!==v))try{v.uploadArtwork(l,X)}catch(Z){if(v.kind==="Canvas 2D")throw Z;return q(Z.message)}}).catch(X=>{f||s!==v||(k.add(l),C(X.message),T(`光盘 ${te(l+1)} 加载失败 / Artwork unavailable`,!0))}).finally(()=>L.delete(l));return L.set(l,b),b}function I(){clearTimeout(m);const l=s,y=[0,-1,1,-2,2,-3,3,4],v=++x,L=y.map(b=>(t.id+b+i.discs.length)%i.discs.length);async function E(){if(l!==s||v!==x||f||document.hidden)return;const b=L.shift();b!==void 0&&(await g(b),l===s&&v===x&&(m=setTimeout(E,95)))}m=setTimeout(E,160)}function P(){return w?Promise.resolve():S||(S=Y(o?"web/frame-lite.webp":"web/frame.webp","high").catch(()=>Y(i.frame,"high")).then(l=>{w=!0,c.frame.src=l.src,c.deck.classList.add("has-frame"),c.frame.hidden=M==="vcd"}).catch(l=>{C(l.message)}).finally(()=>{S=null}),S)}async function A(){const l=s;await Promise.all([g(t.id,"high"),M==="player"?P():null]),!(l!==s||f)&&(p=!0,c.enter.disabled=!1,k.size||M==="player"&&!w?T("部分画面未加载 / Retry available",!0):T(),I())}c.retry.onclick=()=>{k.clear(),T("正在重试画面 / Retrying"),A()};const z=navigator.userAgent,Q=(/iPhone|iPad|iPod/i.test(z)||/Macintosh/i.test(z)&&navigator.maxTouchPoints>1)&&(/MicroMessenger/i.test(z)||/AppleWebKit/i.test(z)&&!/Version\/[^ ]+.*Safari\//i.test(z)),j=N.get("render");U(j==="compat"||!j&&Q,!j&&Q?"内置 WebKit · 优先启用兼容绘制":"");const ue=()=>{a||!p||(a=!0,c.welcome.hidden=!0,i.bgm.file&&e.toggleBgm().catch(l=>{C(l.message),$("浏览器未启用音频。")}))};function _(l,y){if(!p)return!1;if(a?l==="BGM_TOGGLE"&&e.toggleBgm().catch(E=>{C(E.message),$("背景音乐无法播放")}):ue(),l==="BGM_TOGGLE")return e.input(t.now),!0;l==="DISC_PLAY"&&(l=t.state==="Showcase"?"FIST":"OPEN");const v=t.id,L=t.act(l,y);return L&&(e.input(t.now),(v!==t.id||l==="RESET")&&(g(t.id,"high"),I()),l==="RESET"?e.reset():t.state==="DraggingOut"&&e.prepareVideo(t.id),e.syncVideo(t),e.syncSfx(t,!0)),L}window.dispatchAction=_,d&&(window.childhoodDebug={state:t,media:e,get renderer(){return s}});const Le=Ke({enter:c.enter,dispatch:_,state:t,media:e});c.camera.onclick=async()=>{if(h!=null&&h.active){h.stop(),c.camera.textContent="开启摄像头",c.debug.hidden=!0;return}c.camera.disabled=!0;try{if(!h){const{Camera:l}=await Ue(async()=>{const{Camera:y}=await import("./gesture-u6fF-C4V.js");return{Camera:y}},[],import.meta.url);if(f)return;h=new l(_,d?c.gesture:null),d&&c.debug.prepend(h.video)}if(await h.start(),f){h.stop();return}c.camera.textContent="关闭摄像头",c.debug.hidden=!d}catch(l){C("摄像头 · "+l.message),$("摄像头不可用。你仍可用键盘、鼠标或触屏。")}finally{c.camera.disabled=!1}},c.enter.onclick=ue,c.mode.onclick=()=>{Se(M==="player"?"vcd":"player"),M==="player"&&!w&&P().then(()=>{w||T("外框加载失败 / Retry available",!0)}),I()},c.return.onclick=()=>_("DOWN"),c.reset.onclick=()=>_("RESET"),c.bgm.onclick=()=>_("BGM_TOGGLE"),c.fullscreen.onclick=Te,Se(M);const pe={ArrowLeft:"LEFT",ArrowRight:"RIGHT",ArrowUp:"UP",ArrowDown:"DOWN",o:"OPEN",f:"FIST",r:"RESET",b:"BGM_TOGGLE",0:"RESET",Insert:"RESET",1:"UP",2:"OPEN",3:"FIST",4:"DOWN",5:"RESET"};window.addEventListener("keydown",l=>{if(l.repeat||l.ctrlKey||l.metaKey||l.altKey||Pe("guide-dialog").hasAttribute("open"))return;if(l.key==="Escape"&&c.cabinet.classList.remove("immersive"),l.key==="F11"){l.preventDefault(),Te();return}if(l.key===" "&&l.target instanceof HTMLButtonElement)return;const y=l.key===" "?"DISC_PLAY":pe[l.key]||pe[l.key.toLowerCase()];y&&(l.preventDefault(),_(y))});let F;c.screen.onpointerdown=l=>{var y,v;!l.isPrimary||l.button!==0||(F={id:l.pointerId,x:l.clientX,y:l.clientY,touch:l.pointerType==="touch"},(v=(y=c.scene).setPointerCapture)==null||v.call(y,l.pointerId))},c.screen.onpointercancel=c.screen.onlostpointercapture=l=>{(F==null?void 0:F.id)===l.pointerId&&(F=null)},c.screen.onpointerup=l=>{if((F==null?void 0:F.id)!==l.pointerId)return;const y=l.clientX-F.x,v=l.clientY-F.y,L=F.touch;if(F=null,Math.max(Math.abs(y),Math.abs(v))>(L?30:28)){_(Math.abs(y)>=Math.abs(v)?y<0?"RIGHT":"LEFT":v<0?"UP":"DOWN");return}const E=c.scene.getBoundingClientRect();if(L){if(t.flip<1)return;const Z=l.clientX-E.left,De=l.clientY-E.top,ae=Ie(M,t,E.width,E.height).reverse().find(W=>s.artworkMask&1<<W.id&&W.alpha>.13&&((Z-W.x)/W.rx)**2+((De-W.y)/W.radius)**2<=1);ae&&_(ae.id===t.id?"CENTER":"SELECT",ae.id);return}const b=(l.clientX-E.left-E.width*.5)/E.height,X=M==="player"?.235*.59/ne.height:.2;Math.abs(b)<X||["Showcase","Stopped","Ready"].includes(t.state)?_("CENTER"):_(b<0?"LEFT":"RIGHT")},T("正在读取外框与首张光盘 / Loading first disc");let se=performance.now(),me=0,ge=0;const Ce=se;let re;function ve(l){const y=(l-se)/1e3,v=Math.min(.25,Math.max(0,y));se=l;const L=(l-Ce)/1e3,E=Math.max(1,Math.ceil(v/.025));for(let b=1;b<=E;b++)t.tick(L-v+v*b/E,v/E);if(e.tick(t,v),p&&s){try{s.filterVideo(e,t.now),e.updateVideoBlend(t,v,s.lastMediaVersion===e.videoVersion);const b=o&&t.state==="Idle"&&t.flip>=1;(!b||l>=ge)&&(s.render(M,t,e,Math.min(b?.025:.12,y)),ge=l+30,u||(u=!0,C("首帧已绘制"),performance.mark("childhood-first-frame")))}catch(b){s.kind!=="Canvas 2D"?q(b.message):k.has(-1)||(k.add(-1),C(b.message),T("画面暂不可用 / Retry available",!0))}tt(t,e),nt(e.bands)}Le(),J&&l>=me&&(c["diagnostic-log"].textContent=V(),me=l+700),re=requestAnimationFrame(ve)}re=requestAnimationFrame(ve),document.addEventListener("visibilitychange",()=>{document.hidden||I()}),window.addEventListener("pagehide",l=>{h==null||h.stop(),c.camera.textContent="开启摄像头",c.debug.hidden=!0,!l.persisted&&(f=!0,clearTimeout(m),cancelAnimationFrame(re),s.destroy(),e.destroy())}),await A()}it().catch(r=>{C(r.message),J&&(c["diagnostic-log"].textContent=K.join(`
`)),c.welcome.hidden=!0,c.fatal.hidden=!1,c.fatal.textContent="无法启动记忆系统 / Unable to initialize · "+r.message,c["loading-text"].textContent="加载失败 / Loading failed",c.retry.hidden=!1,c.retry.onclick=()=>location.reload()});export{Ue as _};
