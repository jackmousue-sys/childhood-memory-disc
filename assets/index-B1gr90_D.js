(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))e(o);new MutationObserver(o=>{for(const n of o)if(n.type==="childList")for(const h of n.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&e(h)}).observe(document,{childList:!0,subtree:!0});function i(o){const n={};return o.integrity&&(n.integrity=o.integrity),o.referrerPolicy&&(n.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?n.credentials="include":o.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function e(o){if(o.ep)return;o.ep=!0;const n=i(o);fetch(o.href,n)}})();const Be="modulepreload",je=function(a,t){return new URL(a,t).href},Se={},Ne=function(t,i,e){let o=Promise.resolve();if(i&&i.length>0){let h=function(c){return Promise.all(c.map(u=>Promise.resolve(u).then(r=>({status:"fulfilled",value:r}),r=>({status:"rejected",reason:r}))))};const s=document.getElementsByTagName("link"),f=document.querySelector("meta[property=csp-nonce]"),p=(f==null?void 0:f.nonce)||(f==null?void 0:f.getAttribute("nonce"));o=h(i.map(c=>{if(c=je(c,e),c in Se)return;Se[c]=!0;const u=c.endsWith(".css"),r=u?'[rel="stylesheet"]':"";if(!!e)for(let b=s.length-1;b>=0;b--){const S=s[b];if(S.href===c&&(!u||S.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${r}`))return;const y=document.createElement("link");if(y.rel=u?"stylesheet":Be,u||(y.as="script"),y.crossOrigin="",y.href=c,p&&y.setAttribute("nonce",p),document.head.appendChild(y),u)return new Promise((b,S)=>{y.addEventListener("load",b),y.addEventListener("error",()=>S(new Error(`Unable to preload CSS for ${c}`)))})}))}function n(h){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=h,window.dispatchEvent(s),!s.defaultPrevented)throw h}return o.then(h=>{for(const s of h||[])s.status==="rejected"&&n(s.reason);return t().catch(n)})},Xe={Idle:"SELECT",DraggingOut:"LOADING",Ready:"READY",Expanding:"DECODE",Showcase:"PLAY",Stopping:"PAUSE",Stopped:"PAUSE",Returning:"RETURN"},G=a=>Math.max(0,Math.min(1,a)),F=a=>G(a)**2*(3-2*G(a)),re=(a,t,i)=>F((i-a)/(t-a));class $e{constructor(t){this.count=t,this.now=0,this.reset()}reset(){Object.assign(this,{state:"Idle",id:0,old:0,direction:1,flipStart:-1/0,burst:-100,pull:0,zoom:1,speed:0,spin:0,orbit:0,memory:0,rear:0,opacity:0,revealStart:null,artworkFadeStart:null,playedId:-1})}get playing(){return this.state==="Expanding"||this.state==="Showcase"}get flip(){return G(this.now-this.flipStart)}get displayId(){return this.flip<.5?this.old:this.id}get titleOpacity(){return F(Math.abs(this.flip*2-1))}act(t,i){const e=this.state;if(t==="CENTER")return this.act(e==="Idle"?"UP":e==="Showcase"?"FIST":"OPEN");if(t==="RESET")this.reset();else if(["LEFT","RIGHT","SELECT"].includes(t)&&this.flip>=1){let o=t==="RIGHT"?1:-1;if(t==="SELECT"){if(!Number.isInteger(i)||i<0||i>=this.count||i===this.id)return!1;o=(i-this.id+this.count)%this.count,o>this.count/2&&(o-=this.count)}this.old=this.id,this.direction=o,this.id=(this.id+o+this.count)%this.count,this.flipStart=this.now}else if(t==="UP"&&e==="Idle")this.state="DraggingOut";else if(t==="OPEN"&&["Ready","Stopped"].includes(e))this.state="Expanding",this.burst=this.now;else if(t==="FIST"&&e==="Showcase")this.state="Stopping",this.burst=this.now;else if(t==="DOWN"&&["Ready","Stopped","Showcase"].includes(e))this.state="Returning";else return!1;return!0}tick(t,i){this.now=t;const e=this.state,o=this.playing,n=["Idle","Returning"].includes(e)?0:1;this.pull+=(n-this.pull)*i*5,this.zoom+=((o?1.65:1)-this.zoom)*i*4.5,this.speed+=((o?.9:0)-this.speed)*i*4,this.spin+=this.speed*i,this.orbit+=i*(e==="Idle"?.18:.06),e==="DraggingOut"&&this.pull>.99&&(this.state="Ready"),e==="Expanding"&&1.65-this.zoom<.015&&(this.state="Showcase"),e==="Stopping"&&this.zoom-1<.01&&this.speed<.015&&(this.state="Stopped"),e==="Returning"&&this.pull<.005&&this.zoom-1<.01&&Object.assign(this,{state:"Idle",pull:0,zoom:1,spin:0,speed:0}),this.memory=this.state==="Idle"?0:this.memory+((o?1:0)-this.memory)*i*(o?1.8:.65),o?(this.revealStart??(this.revealStart=t),(this.artworkFadeStart===null||this.playedId!==this.id)&&(this.artworkFadeStart=t),this.playedId=this.id,t-this.revealStart>=.5&&(this.rear=G(this.rear+i/2.5)),this.opacity=G((t-this.artworkFadeStart-2)/2.5)):(this.revealStart=this.artworkFadeStart=null,this.rear=G(this.rear-i/2),this.opacity=G(this.opacity-i/2))}}const He=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
uniform sampler2D detailInput;
uniform int uDetailId;
uniform float uDetailMix;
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
    vec4 preview = texture(artworkInput,vec3(uv,index));
    if (int(index) == uDetailId && uDetailMix > 0.0) return mix(preview,texture(detailInput,uv),uDetailMix);
    return preview;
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
`,Ye=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vUV;
uniform sampler2D videoInput;
uniform sampler2DArray artworkInput;
uniform sampler2D detailInput;
uniform int uDetailId;
uniform float uDetailMix;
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
    vec4 preview = texture(artworkInput,vec3(uv,index));
    if (int(index) == uDetailId && uDetailMix > 0.0) return mix(preview,texture(detailInput,uv),uDetailMix);
    return preview;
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
`,Ke=`#version 300 es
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
`,ve=a=>new URL("assets/"+a,document.baseURI).href,W={left:.032297,bottom:.268863,width:.935406,height:.600425},Ue=matchMedia("(any-pointer: coarse)").matches||navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=1024;function j(a,t="auto",i,e=18e3){return new Promise((o,n)=>{if(i!=null&&i.aborted)return n(new DOMException("Image cancelled","AbortError"));const h=new Image;h.decoding="async",h.fetchPriority=t;const s=c=>{clearTimeout(p),h.onload=h.onerror=null,i==null||i.removeEventListener("abort",f),c?(h.removeAttribute("src"),n(c instanceof Error?c:new Error(c+" · "+a))):o(h)},f=()=>s(new DOMException("Image cancelled","AbortError")),p=setTimeout(()=>s("图片请求超时"),e);i==null||i.addEventListener("abort",f,{once:!0}),h.onload=()=>s(),h.onerror=()=>s("图片无法解码或下载"),h.src=ve(a)})}async function Qe(a,t,i,e){const o=a.discs[t].art,n=o.replace(/\.png$/i,"");try{return await j(`web/${n}-${i?"lite":"full"}.webp`,e)}catch{const[h,s]=await Promise.all([j(o,e),j(a.overlay,e).catch(()=>null)]),f=document.createElement("canvas");f.width=i?720:1221,f.height=i?636:1079;const{width:p,height:c}=f,u=f.getContext("2d");if(u.drawImage(h,0,0,p,c),s){u.globalCompositeOperation="source-atop",u.globalAlpha=.45;const r=p/1.2,x=c/1.5933;u.drawImage(s,(p-r)/2,(c-x)/2,r,x)}return f}}const fe=Ue&&Math.min(screen.width,screen.height)<600;function Fe(a,t,i){const e=Math.min(i,2048/Math.max(a,t,1),Math.sqrt(18e5/Math.max(1,a*t)));return[Math.max(2,Math.round(a*e)),Math.max(2,Math.round(t*e))]}let ue;async function Ze(a,t,i,e){const o=await j(a.discs[t].art,"auto",e,35e3);ue??(ue=j(a.overlay).catch(r=>{throw ue=null,r}));const n=await ue;if(e.aborted)throw new DOMException("Detail cancelled","AbortError");const h=document.createElement("canvas");h.width=Math.min(i,o.naturalWidth),h.height=Math.round(h.width*o.naturalHeight/o.naturalWidth);const{width:s,height:f}=h,p=h.getContext("2d");p.imageSmoothingQuality="high",p.drawImage(o,0,0,s,f),p.globalCompositeOperation="source-atop",p.globalAlpha=.45;const c=s/1.2,u=f/1.5933;return p.drawImage(n,(s-c)/2,(f-u)/2,c,u),h}const Je=`#version 300 es
out vec3 vUV;
void main(){
  vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  vUV=vec3(q,0.0);
  gl_Position=vec4(q*2.0-1.0,0.0,1.0);
}`,ze=a=>a-Math.floor(a),Y=Math.fround,oe=(a,t)=>ze(Y(Y(Math.sin(Y(Y(a*127.1)+Y(t*311.7))))*Y(43758.5453))),ke=Array.from({length:48},(a,t)=>.3+oe(t,2)*.16),et=Array.from({length:24},(a,t)=>({lifeRate:.12+oe(t,8)*.09,size:(1+Math.floor(oe(t,3)*2))*(oe(t,6)>=.65?1:-1),x:Math.cos(t*2.399),y:Math.sin(t*2.399)}));class tt{constructor(t,i,e,o=e){var s;const n=t.getContext("webgl2",{alpha:!1,antialias:!1,preserveDrawingBuffer:!1});if(!n)throw new Error("此浏览器需要 WebGL 2.0 来显示光盘。");if(this.gl=n,this.canvas=t,this.canvasSize=t.getBoundingClientRect(),this.compact=e,this.phone=o,this.kind=e?"WebGL 2 / Lite":"WebGL 2",this.artWidth=e?720:1221,this.artHeight=e?636:1079,this.textureBytes=this.artWidth*this.artHeight*i*4,this.limits={texture:n.getParameter(n.MAX_TEXTURE_SIZE),layers:n.getParameter(n.MAX_ARRAY_TEXTURE_LAYERS),fragmentHighp:(s=n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT))==null?void 0:s.precision},this.limits.texture<this.artWidth||this.limits.layers<i)throw new Error("WebGL 纹理尺寸或层数不足");this.programs={};for(const[f,p]of Object.entries({player:He,vcd:Ye,filter:Ke})){const c=n.createProgram(),u=[[n.VERTEX_SHADER,Je],[n.FRAGMENT_SHADER,p]].map(([r,x])=>{const y=n.createShader(r);if(n.shaderSource(y,x),n.compileShader(y),!n.getShaderParameter(y,n.COMPILE_STATUS))throw new Error(f+": "+n.getShaderInfoLog(y));return n.attachShader(c,y),y});if(n.linkProgram(c),!n.getProgramParameter(c,n.LINK_STATUS))throw new Error(n.getProgramInfoLog(c));for(const r of u)n.detachShader(c,r),n.deleteShader(r);this.programs[f]={program:c,uniforms:new Map}}this.artwork=this.texture(n.TEXTURE_2D_ARRAY,1),n.texStorage3D(n.TEXTURE_2D_ARRAY,1,n.RGBA8,this.artWidth,this.artHeight,i);const h=n.getError();if(h!==n.NO_ERROR)throw new Error("WebGL 纹理分配失败 · "+h);this.staging=document.createElement("canvas"),this.staging.width=this.artWidth,this.staging.height=this.artHeight,this.stagingContext=this.staging.getContext("2d",{willReadFrequently:!0}),this.stagingContext.setTransform(1,0,0,-1,0,this.artHeight),this.video=this.texture(n.TEXTURE_2D,0),this.filtered=this.texture(n.TEXTURE_2D,0),this.fbo=n.createFramebuffer(),this.artworkMask=0,this.detailId=-1,this.detailMax=Math.min(this.limits.texture,o?1536:2048),this.detail=this.texture(n.TEXTURE_2D,2),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array(4)),n.activeTexture(n.TEXTURE0),this.quality=e?.8:1,this.avgFrame=1/60,this.lastVideoTime=-1,this.lastMediaVersion=-1,this.stars=new Float32Array(96),this.sparkles=new Float32Array(192),this.discOrder=Int32Array.from({length:9},(f,p)=>p);for(const f of[this.video,this.filtered])n.bindTexture(n.TEXTURE_2D,f),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));typeof ResizeObserver=="function"?(this.resizeObserver=new ResizeObserver(([f])=>{this.canvasSize=f.contentRect}),this.resizeObserver.observe(t)):(this.resize=()=>{this.canvasSize=t.getBoundingClientRect()},window.addEventListener("resize",this.resize))}texture(t,i){const e=this.gl,o=e.createTexture();e.activeTexture(e.TEXTURE0+i),e.bindTexture(t,o);for(const n of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(t,n,e.LINEAR);for(const n of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(t,n,e.CLAMP_TO_EDGE);return o}uploadArtwork(t,i){const{gl:e,artWidth:o,artHeight:n,stagingContext:h}=this;h.clearRect(0,0,o,n),h.drawImage(i,0,0,o,n),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D_ARRAY,this.artwork),e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,t,o,n,1,e.RGBA,e.UNSIGNED_BYTE,h.getImageData(0,0,o,n).data);const s=e.getError();if(s!==e.NO_ERROR)throw new Error("WebGL 光盘上传失败 · "+s);this.artworkMask|=1<<t}uploadDetail(t,i,e){const{gl:o}=this;o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,this.detail),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0);try{o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,i)}finally{o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1)}const n=o.getError();if(n!==o.NO_ERROR)throw new Error("高清纹理上传失败 · "+n);this.detailWidth=i.width,this.detailHeight=i.height,this.detailId=t,this.detailAt=e}use(t){this.active=this.programs[t],this.gl.useProgram(this.active.program)}uniform(t,i,...e){const{uniforms:o,program:n}=this.active;o.has(t)||o.set(t,this.gl.getUniformLocation(n,t)),this.gl["uniform"+i](o.get(t),...e)}filterVideo(t,i){var c;const e=this.gl,o=t.video;if(!t.hasDecodedVideo||o.paused&&o.preload!=="auto"&&!t.videoAlpha||o.currentTime===this.lastVideoTime&&t.videoVersion===this.lastMediaVersion)return;const n=(c=o.getVideoPlaybackQuality)==null?void 0:c.call(o).totalVideoFrames;if(t.videoVersion===this.lastMediaVersion&&n>0&&n===this.lastVideoFrames&&Math.abs(o.currentTime-this.lastVideoTime)<.12)return;e.activeTexture(e.TEXTURE0);const h=Math.min(1,(this.phone?720:1280)/Math.max(o.videoWidth,o.videoHeight)),s=Math.round(o.videoWidth*h),f=Math.round(o.videoHeight*h);(s!==this.filterWidth||f!==this.filterHeight)&&(this.filterWidth=s,this.filterHeight=f,e.bindTexture(e.TEXTURE_2D,this.filtered),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,s,f,0,e.RGBA,e.UNSIGNED_BYTE,null)),e.bindTexture(e.TEXTURE_2D,this.video),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);const p=e.getError();if(p!==e.NO_ERROR)throw new Error("WebGL 视频纹理上传失败 · "+p);if(e.bindFramebuffer(e.FRAMEBUFFER,this.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,this.filtered,0),this.lastMediaVersion!==t.videoVersion&&e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw e.bindFramebuffer(e.FRAMEBUFFER,null),new Error("视频帧缓冲不可用");e.viewport(0,0,s,f),this.use("filter"),this.uniform("videoInput","1i",0),this.uniform("uFilter","4f",i,.55,.35,.025),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),this.lastVideoTime=o.currentTime,this.lastMediaVersion=t.videoVersion,this.lastVideoFrames=n}setParticles(t,i,e){const{now:o,pull:n,zoom:h}=i,s=t==="player",f=s?0:re(1,1.65,h),p=(s?.14:.08)+Math.sin(o*1.4)*.018*(1-n)-.04*f,c=.235*h*(1+.12*n)*(1-.15*f);for(let u=0;u<(e?12:24);u++){const r=et[u],x=u*4,y=ze(o*r.lifeRate+u*.618);this.stars[x]=r.x*c+Math.sin(y*4+u)*.025,this.stars[x+1]=p+r.y*c-y*.4,this.stars[x+2]=r.size,this.stars[x+3]=Math.sin(y*Math.PI)*(.18+n*.82)}for(let u=0;u<(e?24:48);u++){const r=u*2.399+o*.28,x=u*4;this.sparkles[x]=Math.cos(r)*ke[u],this.sparkles[x+1]=Math.sin(r)*ke[u]*.8,this.sparkles[x+2]=.5+.5*Math.sin(o*1.8+u)}this.uniform("uStars[0]","4fv",this.stars),this.uniform("uSparkles[0]","4fv",this.sparkles)}render(t,i,e,o){const{gl:n,canvas:h}=this;this.avgFrame+=(o-this.avgFrame)*.025,this.avgFrame>.036?this.quality=Math.max(.48,this.quality-Math.min(.065,(this.avgFrame-.03)*.85)):this.avgFrame<.022&&(this.quality=Math.min(this.compact?.9:1,this.quality+.001));const s=Math.min(this.phone?1.35:1.8,devicePixelRatio)*this.quality,{width:f,height:p}=this.canvasSize,[c,u]=Fe(f,p,s);if((h.width!==c||h.height!==u)&&(h.width=c,h.height=u),n.viewport(0,0,c,u),this.use(t),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,this.filtered),this.uniform("videoInput","1i",0),this.uniform("artworkInput","1i",1),this.uniform("detailInput","1i",2),this.uniform("uDetailId","1i",this.detailId),this.uniform("uDetailMix","1f",this.detailId<0?0:re(0,.24,i.now-this.detailAt)),this.uniform("uArtworkMask","1i",this.artworkMask),t==="player"){const{left:b,bottom:S,width:C,height:A}=W;this.uniform("uAspect","1f",1280/720),this.uniform("uPlayerWindow","4f",b,S,C,A)}else this.uniform("uAspect","1f",f/Math.max(p,1));this.uniform("uVideoAspect","1f",e.video.videoWidth/e.video.videoHeight||16/9),this.uniform("uTime","1f",i.now),this.uniform("uMemory","1f",i.memory);const r=this.avgFrame>(this.compact?.025:.05);this.uniform("uLite","1i",r?1:0),this.setParticles(t,i,r),this.uniform("uMotion","4f",i.pull,i.zoom,i.spin,i.orbit),this.uniform("uControl","4f",i.id,i.flip,i.old,i.direction);const x=i.flip,y=i.direction*(1-x*x*(3-2*x));if(this.discOrder.sort((b,S)=>Math.abs(S-4+y)-Math.abs(b-4+y)||b-S),this.uniform("uDiscOrder[0]","1iv",this.discOrder),this.uniform("uFX","4f",i.now-i.burst,i.speed/.9,i.pull,i.rear),this.uniform("uVideo","4f",e.videoAlpha,.95,.4,i.opacity),n.drawArrays(n.TRIANGLES,0,3),this.lastCheckedMode!==t){const b=n.getError();if(b!==n.NO_ERROR)throw new Error("WebGL 首帧绘制失败 · "+b);this.lastCheckedMode=t}}destroy(){var i;(i=this.resizeObserver)==null||i.disconnect(),this.resize&&window.removeEventListener("resize",this.resize),this.staging.width=this.staging.height=1;const{gl:t}=this;for(const{program:e}of Object.values(this.programs))t.deleteProgram(e);for(const e of[this.video,this.filtered,this.artwork,this.detail])t.deleteTexture(e);t.deleteFramebuffer(this.fbo)}}const nt=(a,t,i)=>a+(t-a)*i;function Oe(a,t,i,e){const o=a==="player",n=o?W:{left:0,bottom:0,width:1,height:1},h=e*(o?.59:.85)/n.height,s=i*(.5-n.left)/n.width,f=e*(n.bottom+n.height-.5)/n.height,{now:p,pull:c,zoom:u,rear:r,spin:x}=t,y=F(t.flip),b=t.direction*(1-y),S=Math.sin(p*1.4)*.018,C=[];for(let A=-4;A<=4;A++){const U=A+b,k=Math.abs(U),R=1-F((k-(o?3:2))/.8);if(!R)continue;const z=(t.id+A+t.count)%t.count,v=1-F(k),O=U*1.7,I=1-v;let L=o?1-k*.045:Math.max(.35,1-k*.16);L*=1+Math.sin(p*.85+O)*.018*I,L=nt(L*(1-c*.3),u*(1+c*.12),v);const M=U*(o?.35:.25)+(Math.sin(p*.65+O)*.008+Math.sign(U)*c*.035)*I;let N=(o?.14:.08)-k*.015+S+(Math.sin(p*1.1+O)*.026-c*.2-1.5*F(r))*I-S*c*v;if(!o){const B=F((u-1)/.65);N+=.045*c*v*(1-F((u-1)/.55))+B*(.06-.1*v),L*=1-.15*B*v}const X=!o&&(A===0||A===-t.direction)?Math.max(.035,Math.abs(Math.cos(y*Math.PI))):1,$=L*.235*h;C.push({id:z,d:k,focus:v,slot:A,x:s+M*h,y:f-N*h,radius:$,rx:$*X*Math.max(.8,1-k*.02*I),alpha:R*(1-F(r)*I)*(1-.6*F(t.opacity)*v),angle:Math.sin(p*.35+z*1.7)*.12+x*c*v+z*Math.PI/4})}return C.sort((A,U)=>U.d-A.d||A.slot-U.slot)}function it(a,t,i,e,o,n){const h=Math.max(o/i,n/e);a.drawImage(t,(o-i*h)/2,(n-e*h)/2,i*h,e*h)}class ot{constructor(t,i=!1){const e=t.getContext("2d",{alpha:!1});if(!e)throw new Error("浏览器未提供可用的二维画布");this.canvas=t,this.ctx=e,this.kind="Canvas 2D",this.phone=i,this.detailMax=i?1536:2048,this.detailId=-1,this.videoFrame=document.createElement("canvas"),this.videoContext=this.videoFrame.getContext("2d"),this.lastVideoTime=-1,this.artwork=new Map,this.artworkMask=0,this.textureBytes=0,this.lastMediaVersion=-1,this.canvasSize=t.getBoundingClientRect(),this.resize=()=>{this.canvasSize=t.getBoundingClientRect()},typeof ResizeObserver=="function"?(this.observer=new ResizeObserver(this.resize),this.observer.observe(t)):window.addEventListener("resize",this.resize)}uploadArtwork(t,i){const e=[10,24,64].map(o=>{const n=document.createElement("canvas");return n.width=n.height=o,n.getContext("2d").drawImage(i,0,0,o,o),n});this.artwork.set(t,{image:i,layers:e}),this.artworkMask|=1<<t,this.textureBytes+=i.width*i.height*4}uploadDetail(t,i,e){this.detail&&(this.detail.width=this.detail.height=1),this.detailId=t,this.detail=i,this.detailWidth=i.width,this.detailHeight=i.height,this.detailAt=e}filterVideo(t){const i=t.video;if(!t.hasDecodedVideo||i.paused&&i.preload!=="auto"&&!t.videoAlpha||i.currentTime===this.lastVideoTime&&this.lastMediaVersion===t.videoVersion)return;const e=this.videoFrame,o=Math.min(1,(this.phone?720:1280)/Math.max(i.videoWidth,i.videoHeight)),n=Math.round(i.videoWidth*o),h=Math.round(i.videoHeight*o);(e.width!==n||e.height!==h)&&(e.width=n,e.height=h);try{this.videoContext.drawImage(i,0,0,n,h),this.lastVideoTime=i.currentTime,this.lastMediaVersion=t.videoVersion}catch(s){this.lastVideoError!==t.videoVersion&&(this.lastVideoError=t.videoVersion,t.record("Canvas 2D 视频绘制等待 · "+s.message))}}render(t,i,e){const{width:o,height:n}=this.canvasSize;if(!o||!n)return;const{canvas:h,ctx:s}=this,[f,p]=Fe(o,n,Math.min(this.phone?1.5:1.85,devicePixelRatio));if(h.width!==f||h.height!==p){h.width=f,h.height=p;const c=s.createRadialGradient(f*.49,p*.45,p*.1,f*.49,p*.45,f*.62);c.addColorStop(0,"#523348"),c.addColorStop(.7,"#211830"),c.addColorStop(1,"#15101d"),this.glow=c}if(s.fillStyle=this.glow,s.fillRect(0,0,f,p),e.videoAlpha&&this.lastMediaVersion===e.videoVersion){const c=this.videoFrame;s.save(),s.globalAlpha=e.videoAlpha*.75;const u=t==="player"?f/W.width:f,r=t==="player"?p/W.height:p;t==="player"&&s.translate(-u*W.left,r*W.bottom+p-r),it(s,c,c.width,c.height,u,r),s.restore()}for(const c of Oe(t,i,f,p)){const u=this.artwork.get(c.id);if(!u||c.alpha<.015)continue;s.save(),s.translate(c.x,c.y),s.scale(c.rx/c.radius,1);const r=c.radius;s.globalAlpha=c.alpha,s.shadowColor=c.focus>.5?"#f8b7b3":"#9381be",s.shadowBlur=8,s.strokeStyle="#ddafc6",s.lineWidth=1.5,s.beginPath(),s.arc(0,0,r,0,Math.PI*2),s.stroke(),s.shadowBlur=0,s.moveTo(r*.118,0),s.arc(0,0,r*.118,0,Math.PI*2),s.clip("evenodd"),s.rotate(-c.angle),s.imageSmoothingEnabled=c.d<.5;const x=s.imageSmoothingEnabled?u.image:u.layers[c.d>2.5?0:c.d>1.5?1:2],y=this.detailId===c.id&&c.d<.5?F((i.now-this.detailAt)/.24):0,b=c.alpha*y;y<1&&(s.globalAlpha=c.alpha*(1-y)/(1-b),s.drawImage(x,-r*1.13,-r,r*2.26,r*2)),y>0&&(s.globalAlpha=b,s.imageSmoothingQuality="high",s.drawImage(this.detail,-r*1.13,-r,r*2.26,r*2)),s.restore()}for(let c=0;c<18;c++){const u=c*2.399+i.now*.1,r=(c*.53+i.now*.14)%1;s.globalAlpha=Math.sin(r*Math.PI)*(i.playing?.37:.25),s.fillStyle=c%2?"#afd9cd":"#f5bdcb",s.fillRect(f/2+Math.cos(u)*f*.28*r,p*.42+Math.sin(u)*p*.39*r,2,2)}s.globalAlpha=1}destroy(){var t;(t=this.observer)==null||t.disconnect(),window.removeEventListener("resize",this.resize),this.artwork.clear(),this.videoFrame.width=this.videoFrame.height=1,this.detail&&(this.detail.width=this.detail.height=1)}}const T=a=>document.getElementById(a);function Me(a){try{return localStorage.getItem(a)}catch{return null}}function pe(a){try{localStorage.setItem(a,"1")}catch{}}function st({enter:a,dispatch:t,state:i,media:e}){const o=T("guide-dialog"),n=T("instructions"),h=T("credits"),s=T("rotate-tip"),f=T("touch-controls"),p=T("state-tip"),c=[...f.querySelectorAll("button")];let u,r,x,y,b,S,C;const A={Idle:"左右切换，选择你的童年记忆。",Ready:"点击光盘或展开手掌，开启记忆。",Showcase:"享受记忆，向下滑动或点击放回按钮退出。",Stopped:"再次播放，或将光盘放回。",Returning:"正在归位。"};function U(v){o.hasAttribute("open")||(b=v,y=document.activeElement,T("guide-start").hidden=!v,T("guide-skip").textContent=v?"跳过":"关闭",typeof o.showModal=="function"?o.showModal():(o.setAttribute("open",""),T("guide-skip").focus()))}function k(){n.parentElement===o&&h.before(n),n.classList.remove("guide-in-dialog"),o.classList.remove("show-full")}function R(v=!1){b&&pe("childhood-guide-viewed"),b=!1,k(),o.open&&typeof o.close=="function"?o.close():o.removeAttribute("open"),v&&!a.disabled?a.click():y instanceof HTMLElement&&y!==document.body&&y.focus({preventScroll:!0})}T("help").onclick=()=>U(!1),T("guide-start").onclick=()=>R(!0),T("guide-skip").onclick=()=>R(),T("guide-full").onclick=()=>{document.fullscreenElement||T("cabinet").classList.contains("immersive")?(b&&pe("childhood-guide-viewed"),o.append(n),n.classList.add("guide-in-dialog"),o.classList.add("show-full"),n.focus()):(R(),n.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}),n.focus({preventScroll:!0}))},o.oncancel=v=>{v.preventDefault(),R()},o.addEventListener("keydown",v=>{v.key==="Escape"&&typeof o.showModal!="function"&&(v.preventDefault(),R())}),s.hidden=!!Me("childhood-rotate-dismissed"),T("rotate-dismiss").onclick=()=>{s.hidden=!0,pe("childhood-rotate-dismissed")};for(const v of c)v.onclick=()=>t(v.dataset.action);function z(){f.classList.remove("controls-idle"),clearTimeout(C),C=setTimeout(()=>f.classList.add("controls-idle"),3600)}return T("cabinet").addEventListener("pointerdown",v=>{v.pointerType==="touch"&&z()},{passive:!0,capture:!0}),document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||k(),z()}),Me("childhood-guide-viewed")||U(!0),fetch(new URL("credits.json",document.baseURI)).then(v=>{if(!v.ok)throw new Error("制作人员配置不可用");return v.json()}).then(v=>{T("credit-school").textContent=v.school,T("credit-program").textContent=v.program;const O=T("credit-members");for(const I of v.members){const L=document.createElement("dt"),M=document.createElement("dd");L.textContent=I.name,M.textContent=I.role,O.append(L,M)}}).catch(()=>{T("credit-members").textContent="［成员姓名及分工待填写］"}),()=>{const v=i.state,O=i.flip>=1,I=!e.bgm.paused;if(u!==v){const L=A[v]||"";p.textContent=L,p.classList.toggle("visible",!!L),clearTimeout(S),S=setTimeout(()=>p.classList.remove("visible"),3200),z()}if(u!==v||r!==O||x!==I){const L={LEFT:O,RIGHT:O,UP:v==="Idle",DISC_PLAY:["Ready","Showcase","Stopped"].includes(v),DOWN:["Ready","Showcase","Stopped"].includes(v),BGM_TOGGLE:!0};for(const M of c)M.disabled=!L[M.dataset.action];T("disc-play").textContent=v==="Showcase"?"停止旋转":"播放光盘",T("touch-bgm").textContent=I?"暂停音乐":"播放音乐",u=v,r=O,x=I}}}function Ae(a,t,i="none"){const e=new Audio;return e.loop=t,e.preload=i,a&&(e.src=ve(a)),e}class rt{constructor(t,i,e=()=>{},o=()=>{}){this.config=t,this.warn=i,this.record=e,this.onVideoFailure=o,this.video=document.createElement("video"),this.video.loop=this.video.muted=this.video.defaultMuted=this.video.playsInline=!0,this.video.setAttribute("playsinline",""),this.video.setAttribute("webkit-playsinline",""),this.video.preload="metadata",this.videoAlpha=0,this.videoVersion=0,this.bgm=Ae(t.bgm.file,!0,"metadata"),this.sfx=t.discs.flatMap((n,h)=>n.sfx.map(s=>this.track(s,!0,h))),this.voices=t.idle.map(n=>this.track(n,!1,-1)),this.lastInput=0,this.idleIndex=0,this.bands=new Float32Array(24),this.videoId=-1;for(const n of["loadedmetadata","loadeddata","canplay","playing"])this.video.addEventListener(n,()=>{this.hasVideoSource&&e(`视频 ${this.videoId+1} · ${n} · readyState=${this.video.readyState}`)});this.video.addEventListener("error",()=>{var n,h;this.hasVideoSource&&this.failVideo(`解码 / 请求错误 ${(n=this.video.error)==null?void 0:n.code} ${((h=this.video.error)==null?void 0:h.message)||""}`)})}get hasVideoSource(){return!!(this.videoUrl&&this.video.currentSrc===this.videoUrl)}get hasDecodedVideo(){return this.hasVideoSource&&this.video.readyState>=2&&!this.video.seeking&&!this.video.error&&this.video.videoWidth>0&&this.video.videoHeight>0}failVideo(t){this.videoFailed=!0,this.record(`视频 ${this.videoId+1} · ${t}`),this.warn("背景视频暂不可用。"),this.onVideoFailure()}track(t,i,e){return{el:Ae(t.file,i),file:t.file,volume:t.volume,disc:e,fade:0,active:!1}}connect(t,i){const e=this.context.createGain();return e.gain.value=i,this.context.createMediaElementSource(t).connect(e),e.connect(this.analyser),e}async unlock(){if(!this.context){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.context=new t,this.analyser=this.context.createAnalyser(),this.analyser.fftSize=2048,this.analyser.smoothingTimeConstant=.55,this.analyser.connect(this.context.destination),this.frequency=new Uint8Array(this.analyser.frequencyBinCount),this.connect(this.bgm,this.config.bgm.volume);for(const i of this.sfx)i.gain=this.connect(i.el,0);for(const i of this.voices)i.gain=this.connect(i.el,i.volume)}this.context.state!=="running"&&await this.context.resume()}play(t,i){return t.play().catch(e=>{e.name!=="AbortError"&&(this.record(i+" · "+e.name+" · "+e.message),this.warn(i))})}async toggleBgm(){if(!this.config.bgm.file){this.warn("等待导入原背景音乐");return}this.bgm.paused?await Promise.all([this.unlock(),this.play(this.bgm,"背景音乐无法播放")]):this.bgm.pause()}input(t){this.lastInput=t;for(const{el:i}of this.voices)i.pause()}clearVideo(){clearTimeout(this.videoWarmTimer),this.videoVersion++,this.videoUrl="",this.videoId=-1,this.videoAlpha=0,this.videoStarted=this.videoFailed=!1,this.videoPlayPending=!1,this.video.pause(),this.video.hasAttribute("src")&&(this.video.removeAttribute("src"),this.video.load()),this.video.preload="metadata"}warmSelected(t){clearTimeout(this.videoWarmTimer),this.videoId!==t&&(this.videoId!==-1&&this.clearVideo(),this.videoWarmTimer=setTimeout(()=>this.prepareVideo(t),180))}prepareVideo(t,i=!1){if(clearTimeout(this.videoWarmTimer),this.videoId===t&&!this.videoFailed){if(i&&this.video.preload!=="auto"){this.video.preload="auto";for(const n of this.sfx)n.el.preload=n.disc===t?"auto":"none";this.record(`视频 ${t+1} · 取出期间准备首帧`)}return}this.clearVideo(),this.videoId=t,this.firstDrawVersion=-1,this.video.preload=i?"auto":"metadata";for(const n of this.sfx)n.el.preload=n.disc===t&&i?"auto":"none";const e=this.config.discs[t].video;if(!e)return;const o=new URL(ve(e));this.config.videoRevision&&o.searchParams.set("v",this.config.videoRevision),this.videoUrl=o.href,this.video.src=this.videoUrl,this.record(`视频 ${t+1} · ${this.video.preload} 预加载`)}beginVideo(t){if(this.prepareVideo(t,!0),!this.videoUrl||this.videoPlayPending)return;this.hasVideoSource&&this.video.currentTime>0&&(this.videoVersion++,this.videoAlpha=0,this.video.currentTime=0),this.videoStarted=!0,this.videoPlayPending=!0;const i=this.videoVersion;this.record(`视频 ${t+1} · 请求播放`),this.video.play().catch(e=>{i===this.videoVersion&&this.videoStarted&&this.wasPlaying&&this.failVideo(e.name+" · "+e.message)}).finally(()=>{i===this.videoVersion&&(this.videoPlayPending=!1)})}syncVideo({playing:t,id:i}){const e=t&&(!this.wasPlaying||this.videoId!==i);this.wasPlaying=t,e&&this.beginVideo(i)}retryVideo({id:t,playing:i}){return i?(this.clearVideo(),this.beginVideo(t),!0):!1}syncSfx({playing:t,id:i},e=!1){for(const o of this.sfx){if(o.active=t&&o.disc===i,!o.active){o.blocked=!1;continue}!this.context||!e&&this.context.state!=="running"||o.pending||!o.el.paused||!e&&o.blocked||(o.el.currentTime=0,o.pending=!0,o.el.play().then(()=>{o.blocked=!1}).catch(n=>{o.blocked=o.active,o.active&&n.name!=="AbortError"&&this.warn("独立音效无法加载")}).finally(()=>{o.pending=!1}))}}updateVideoBlend({playing:t,state:i},e,o){if(i==="Idle")return;const n=t&&this.videoStarted&&!this.video.paused&&o&&!this.videoFailed&&!this.video.error;this.videoAlpha=G(this.videoAlpha+e*(n?1/1.5:-1/2)),!t&&!this.videoAlpha&&this.videoStarted&&(this.video.pause(),this.videoStarted=!1)}videoDrawn(){!this.videoAlpha||this.firstDrawVersion===this.videoVersion||(this.firstDrawVersion=this.videoVersion,this.record(`视频 ${this.videoId+1} · 首帧已进入背景`))}reset(){this.clearVideo(),this.wasPlaying=!1;for(const t of this.sfx)t.el.pause(),t.active=!1,t.blocked=!1,t.fade=0,t.gain&&(t.gain.gain.value=0)}tick(t,i){var h;const{now:e}=t;if(this.syncVideo(t),t.state==="Idle"){if(this.lastInput=Math.min(this.lastInput,e),this.lastState&&this.lastState!=="Idle"&&(this.clearVideo(),this.warmSelected(t.id)),((h=this.context)==null?void 0:h.state)==="running"&&this.voices.length&&e-this.lastInput>=this.config.idleInterval){const s=this.voices[this.idleIndex++%this.voices.length];this.input(e),s.el.currentTime=0,this.play(s.el,"待机语音无法播放")}}else this.lastInput=e;if(this.lastState=t.state,!this.analyser)return;this.syncSfx(t);for(const s of this.sfx){const f=s.active&&!s.el.paused&&s.el.readyState>=2;s.fade=G(s.fade+i*(f?1/.8:-1/1.2)),s.gain.gain.value=s.volume*F(s.fade),!s.active&&s.fade===0&&!s.el.paused&&s.el.pause()}this.analyser.getByteFrequencyData(this.frequency);const o=this.frequency,n=this.context.sampleRate/this.analyser.fftSize;for(let s=0;s<24;s++){const f=Math.floor(50*280**(s/24)/n),p=Math.min(o.length,Math.max(f+1,Math.floor(50*280**((s+1)/24)/n)));let c=0;for(let r=f;r<p;r++)c+=o[r]**2;const u=p>f?Math.sqrt(c/(p-f))/255:0;this.bands[s]+=(u-this.bands[s])*Math.min(1,i*(u>this.bands[s]?20:7))}}get progress(){return this.bgm.duration>0&&Number.isFinite(this.bgm.duration)?this.bgm.currentTime/this.bgm.duration:0}destroy(){var t;this.reset();for(const i of[this.bgm,...this.voices.map(({el:e})=>e),...this.sfx.map(({el:e})=>e)])i.pause(),i.removeAttribute("src"),i.load();(t=this.context)==null||t.close().catch(()=>{})}}const qe=a=>document.getElementById(a),K=new URLSearchParams(location.search),d=Object.fromEntries(["cabinet","deck","scene","frame","status","number","title","spectrum","bgm","progress","welcome","enter","fatal","mode","return","reset","camera","fullscreen","message","debug","gesture","screen","loading","loading-text","retry","diagnostics","diagnostic-log","diagnostic-copy","retry-renderer"].map(a=>[a,qe(a)]));let V=K.get("mode")==="vcd"?"vcd":"player",Ie,at="";const{left:De,bottom:Ve,width:lt,height:ct}=W;d.deck.style.setProperty("--player-window-inset",[1-Ve-ct,1-De-lt,Ve,De].map(a=>`${a*100}%`).join(" "));if(!CSS.supports("font-size","1cqw")){const a=()=>d.deck.style.setProperty("--deck-unit",d.deck.clientWidth/100+"px");typeof ResizeObserver=="function"?new ResizeObserver(a).observe(d.deck):(window.addEventListener("resize",a),window.addEventListener("orientationchange",a)),a()}function ee(a,t=!1){clearTimeout(Ie),d.message.textContent=a,d.message.hidden=!a,t||(Ie=setTimeout(()=>ee(at,!0),4e3))}function Pe(a){V=a,d.deck.classList.toggle("player",V==="player"),d.deck.classList.toggle("vcd",V==="vcd"),d.frame.hidden=V==="vcd"||!d.deck.classList.contains("has-frame"),d.mode.textContent=V==="player"?"4:3 VCD":"16:9 PLAYER",d.mode.setAttribute("aria-label","切换至 "+d.mode.textContent)}async function Le(){if(document.fullscreenElement)await document.exitFullscreen();else if(d.cabinet.classList.contains("immersive"))d.cabinet.classList.remove("immersive");else try{if(!d.cabinet.requestFullscreen)throw new Error;await d.cabinet.requestFullscreen()}catch{d.cabinet.classList.add("immersive")}}const se=a=>String(a).padStart(2,"0");function me(a,t){a.textContent!==t&&(a.textContent=t)}function dt(a,t){me(d.status,`${se(a.displayId+1)}/${se(a.count)}  ${Xe[a.state]}`),me(d.number,"NO. "+se(a.displayId+1)),me(d.title,t.config.discs[a.displayId].title);const i=V==="vcd"&&a.memory>.5,e=V==="player"?1:i?re(.52,.95,a.memory):1-re(.05,.48,a.memory);d.title.classList.toggle("play-title",i),d.title.style.opacity=a.titleOpacity*e,V==="player"&&d.deck.style.setProperty("--player-label-opacity",a.titleOpacity),d.deck.style.setProperty("--memory",F(a.memory)),d.deck.dataset.state=a.state;const o=t.progress*100;d.progress.firstElementChild.style.width=o+"%",d.progress.firstElementChild.classList.toggle("has-progress",o>.1),d.progress.setAttribute("aria-valuenow",Math.floor(o));const n=!t.bgm.paused;d.bgm.classList.toggle("playing",n),d.bgm.setAttribute("aria-label",n?"暂停背景音乐":"播放背景音乐")}const J=d.spectrum.getContext("2d"),ge=new Int8Array(24).fill(-1);let Ce;function ht(a){if(!J)return;const t=V==="player"&&d.deck.classList.contains("has-frame");let i=t!==Ce;for(let n=0;n<24;n++){const h=Math.round(a[n]*8);i||(i=h!==ge[n]),ge[n]=h}if(!i)return;Ce=t;const{width:e,height:o}=d.spectrum;J.clearRect(0,0,e,o);for(let n=0;n<8;n++){J.fillStyle=t?"#3e452a":`rgb(${112+n*13},${183+n*9},${156+n*11})`;for(let h=0;h<24;h++)J.globalAlpha=n<ge[h]?.9:.08,J.fillRect(h*10+2,o-(n+1)*10+2,6,6)}}const te=[],ne=K.has("diagnostic")||K.has("debug");d.diagnostics.hidden=!ne;d.diagnostics.open=ne;function P(a){te.push(`${Math.round(performance.now())} ms · ${String(a).slice(0,1600)}`),te.length>28&&te.shift(),ne&&console.info("[Childhood]",a)}window.addEventListener("error",a=>{a.message&&P(a.message)});window.addEventListener("unhandledrejection",a=>{var t;return P(((t=a.reason)==null?void 0:t.message)||a.reason)});async function ft(){const a=new AbortController,t=setTimeout(()=>a.abort(),12e3);let i;try{const l=await fetch(new URL("media.json",document.baseURI),{signal:a.signal});if(!l.ok)throw new Error("媒体配置请求失败 · HTTP "+l.status);if(i=await l.json(),i.discs.length!==8)throw new Error("媒体配置须有八张光盘。")}finally{clearTimeout(t)}const e=new $e(i.discs.length);let o=!1;const n=new rt(i,ee,P,()=>{o=!0,M("背景视频暂不可用 / Retry video",!0)});n.video.className="memory-source",n.video.setAttribute("aria-hidden","true"),d.screen.append(n.video);const h=Ue||K.get("quality")==="lite",s=K.has("debug");let f=!1,p=!1,c=!1,u=!1,r,x,y,b=0,S=!1,C,A=new Map,U,k,R;function z(){clearTimeout(U),k==null||k.abort.abort(),k=null,R&&(R.canvas.width=R.canvas.height=1),R=null}function v(l=220){const g=e.id,m=r;!m||m.detailId===g||(k==null?void 0:k.id)===g||(R==null?void 0:R.id)===g||(z(),U=setTimeout(async()=>{const D=new AbortController,E={id:g,abort:D};k=E;try{const w=await Ze(i,g,m.detailMax,D.signal);if(D.signal.aborted||u||m!==r||g!==e.id){w.width=w.height=1;return}R={id:g,canvas:w}}catch(w){D.signal.aborted||P("原始高清纹理未加载："+w.message)}finally{k===E&&(k=null)}},l))}function O(){if(!R||R.id!==e.displayId||!(r.artworkMask&1<<R.id))return;const{id:l,canvas:g}=R;R=null;try{r.uploadDetail(l,g,e.now),P(`高清光盘 ${l+1} · ${r.detailWidth} × ${r.detailHeight}`),r.kind!=="Canvas 2D"&&(g.width=g.height=1)}catch(m){g.width=g.height=1,P(m.message)}}const I=new Set;function L(){var l,g;return["CHILDHOOD renderer diagnostics",navigator.userAgent,`${screen.width} × ${screen.height} · DPR ${devicePixelRatio} · ${V}`,(r==null?void 0:r.kind)||"未初始化",r!=null&&r.limits?"WebGL limits "+JSON.stringify(r.limits):"",`光盘纹理 ${((l=r==null?void 0:r.artworkMask)==null?void 0:l.toString(2))||"0"} · 估算图层 ${Math.round(((r==null?void 0:r.textureBytes)||0)/1048576*10)/10} MiB`,`中央高清盘 ${(r==null?void 0:r.detailId)>=0?r.detailId+1:"—"} · ${(r==null?void 0:r.detailWidth)||0} × ${(r==null?void 0:r.detailHeight)||0}`,`画布 ${d.scene.width} × ${d.scene.height} · ${e.state} · NO.${e.id+1}`,`视频 readyState=${n.video.readyState} · ${n.video.videoWidth}×${n.video.videoHeight} · error=${((g=n.video.error)==null?void 0:g.code)||0}`,...te].filter(Boolean).join(`
`)}d["diagnostic-copy"].onclick=async()=>{const l=L();d["diagnostic-log"].textContent=l;try{await navigator.clipboard.writeText(l),d["diagnostic-copy"].textContent="已复制"}catch{const g=window.getSelection(),m=document.createRange();m.selectNodeContents(d["diagnostic-log"]),g.removeAllRanges(),g.addRange(m),d["diagnostic-copy"].textContent="已选中，可手动复制"}};function M(l="",g=!1){d.loading.hidden=!l,d["loading-text"].textContent=l,d.retry.hidden=!g}function N(l,g){var D;clearTimeout(y),z(),g&&P(g),r==null||r.destroy(),r=null,A=new Map,I.clear();const m=d.scene.cloneNode(!1);m.width=300,m.height=150,d.scene.replaceWith(m),d.scene=m;try{r=l?new ot(m,fe):new tt(m,i.discs.length,h,fe)}catch(E){if(l)throw E;try{const w=m.getContext("webgl2");(D=w==null?void 0:w.getExtension("WEBGL_lose_context"))==null||D.loseContext()}catch{}return r=null,N(!0,E.message)}P("渲染路径 · "+r.kind),r.kind!=="Canvas 2D"&&m.addEventListener("webglcontextlost",E=>{E.preventDefault(),!u&&m===d.scene&&X("WebGL context lost")}),A.clear()}async function X(l,g=!1){try{N(!g,l),M("正在恢复画面 / Restoring picture"),await ae()}catch(m){P(m.message),M("画面恢复失败 / Picture unavailable",!0)}}d["retry-renderer"].onclick=()=>X("手动检测 WebGL",!0);function $(l,g="low"){const m=r;if(m.artworkMask&1<<l||I.has(l))return Promise.resolve();if(A.has(l))return A.get(l);const D=A,E=h||m.kind==="Canvas 2D",w=Qe(i,l,E,g).then(Z=>{if(!(u||r!==m))try{m.uploadArtwork(l,Z)}catch(ie){if(m.kind==="Canvas 2D")throw ie;return X(ie.message)}}).catch(Z=>{u||r!==m||(I.add(l),P(Z.message),M(`光盘 ${se(l+1)} 加载失败 / Artwork unavailable`,!0))}).finally(()=>D.delete(l));return D.set(l,w),w}function B(){clearTimeout(y);const l=r,g=[0,-1,1,-2,2,-3,3,4],m=++b,D=g.map(w=>(e.id+w+i.discs.length)%i.discs.length);async function E(){if(l!==r||m!==b||u||document.hidden)return;const w=D.shift();w!==void 0&&(await $(w),l===r&&m===b&&(y=setTimeout(E,95)))}y=setTimeout(E,160)}function ye(){return S?Promise.resolve():C||(C=j(fe?"web/frame-lite.webp":"web/frame.webp","high").catch(()=>j(i.frame,"high")).then(l=>{S=!0,d.frame.src=l.src,d.deck.classList.add("has-frame"),d.frame.hidden=V==="vcd"}).catch(l=>{P(l.message)}).finally(()=>{C=null}),C)}async function ae(){const l=r;await Promise.all([$(e.id,"high"),V==="player"?ye():null]),!(l!==r||u)&&(p=!0,d.enter.disabled=!1,I.size||V==="player"&&!S?M("部分画面未加载 / Retry available",!0):M(),B(),c&&v())}d.retry.onclick=()=>{if(o){o=!1,M(),n.retryVideo(e)||n.prepareVideo(e.id,e.state==="Ready");return}I.clear(),M("正在重试画面 / Retrying"),ae()};const Q=navigator.userAgent,xe=(/iPhone|iPad|iPod/i.test(Q)||/Macintosh/i.test(Q)&&navigator.maxTouchPoints>1)&&(/MicroMessenger/i.test(Q)||/AppleWebKit/i.test(Q)&&!/Version\/[^ ]+.*Safari\//i.test(Q)),le=K.get("render");N(le==="compat"||!le&&xe,!le&&xe?"内置 WebKit · 优先启用兼容绘制":"");const we=()=>{f||!p||(f=!0,d.welcome.hidden=!0,i.bgm.file&&n.toggleBgm().catch(l=>{P(l.message),ee("浏览器未启用音频。")}))};function _(l,g){if(!p)return!1;if(f?l==="BGM_TOGGLE"&&n.toggleBgm().catch(E=>{P(E.message),ee("背景音乐无法播放")}):we(),l==="BGM_TOGGLE")return n.input(e.now),!0;l==="DISC_PLAY"&&(l=e.state==="Showcase"?"FIST":"OPEN");const m=e.id,D=e.act(l,g);return D&&(n.input(e.now),(m!==e.id||l==="RESET")&&(z(),v(),o&&(o=!1,M()),$(e.id,"high"),B()),l==="RESET"&&n.reset(),e.state==="DraggingOut"||e.state==="Ready"&&m!==e.id?(n.prepareVideo(e.id,!0),v(0)):(m!==e.id||l==="RESET")&&!e.playing&&n.warmSelected(e.id),n.syncVideo(e),n.syncSfx(e,!0)),D}window.dispatchAction=_,s&&(window.childhoodDebug={state:e,media:n,get renderer(){return r}});const _e=st({enter:d.enter,dispatch:_,state:e,media:n});d.camera.onclick=async()=>{if(x!=null&&x.active){x.stop(),d.camera.textContent="开启摄像头",d.debug.hidden=!0;return}d.camera.disabled=!0;try{if(!x){const{Camera:l}=await Ne(async()=>{const{Camera:g}=await import("./gesture-DXFx9xtj.js");return{Camera:g}},[],import.meta.url);if(u)return;x=new l(_,s?d.gesture:null),s&&d.debug.prepend(x.video)}if(await x.start(),u){x.stop();return}d.camera.textContent="关闭摄像头",d.debug.hidden=!s}catch(l){P("摄像头 · "+l.message),ee("摄像头不可用。你仍可用键盘、鼠标或触屏。")}finally{d.camera.disabled=!1}},d.enter.onclick=we,d.mode.onclick=()=>{Pe(V==="player"?"vcd":"player"),V==="player"&&!S&&ye().then(()=>{S||M("外框加载失败 / Retry available",!0)}),B()},d.return.onclick=()=>_("DOWN"),d.reset.onclick=()=>_("RESET"),d.bgm.onclick=()=>_("BGM_TOGGLE"),d.fullscreen.onclick=Le,Pe(V);const be={ArrowLeft:"LEFT",ArrowRight:"RIGHT",ArrowUp:"UP",ArrowDown:"DOWN",o:"OPEN",f:"FIST",r:"RESET",b:"BGM_TOGGLE",0:"RESET",Insert:"RESET",1:"UP",2:"OPEN",3:"FIST",4:"DOWN",5:"RESET"};window.addEventListener("keydown",l=>{if(l.repeat||l.ctrlKey||l.metaKey||l.altKey||qe("guide-dialog").hasAttribute("open"))return;if(l.key==="Escape"&&d.cabinet.classList.remove("immersive"),l.key==="F11"){l.preventDefault(),Le();return}if(l.key===" "&&l.target instanceof HTMLButtonElement)return;const g=l.key===" "?"DISC_PLAY":be[l.key]||be[l.key.toLowerCase()];g&&(l.preventDefault(),_(g))});let q;d.screen.onpointerdown=l=>{var g,m;!l.isPrimary||l.button!==0||(q={id:l.pointerId,x:l.clientX,y:l.clientY,touch:l.pointerType==="touch"},(m=(g=d.scene).setPointerCapture)==null||m.call(g,l.pointerId))},d.screen.onpointercancel=d.screen.onlostpointercapture=l=>{(q==null?void 0:q.id)===l.pointerId&&(q=null)},d.screen.onpointerup=l=>{if((q==null?void 0:q.id)!==l.pointerId)return;const g=l.clientX-q.x,m=l.clientY-q.y,D=q.touch;if(q=null,Math.max(Math.abs(g),Math.abs(m))>(D?30:28)){_(Math.abs(g)>=Math.abs(m)?g<0?"RIGHT":"LEFT":m<0?"UP":"DOWN");return}const E=d.scene.getBoundingClientRect();if(D){if(e.flip<1)return;const ie=l.clientX-E.left,We=l.clientY-E.top,he=Oe(V,e,E.width,E.height).reverse().find(H=>r.artworkMask&1<<H.id&&H.alpha>.13&&((ie-H.x)/H.rx)**2+((We-H.y)/H.radius)**2<=1);he&&_(he.id===e.id?"CENTER":"SELECT",he.id);return}const w=(l.clientX-E.left-E.width*.5)/E.height,Z=V==="player"?.235*.59/W.height:.2;Math.abs(w)<Z||["Showcase","Stopped","Ready"].includes(e.state)?_("CENTER"):_(w<0?"LEFT":"RIGHT")},M("正在读取外框与首张光盘 / Loading first disc");let ce=performance.now(),Ee=0,Re=0;const Ge=ce;let de;function Te(l){const g=(l-ce)/1e3,m=Math.min(.25,Math.max(0,g));ce=l;const D=(l-Ge)/1e3,E=Math.max(1,Math.ceil(m/.025));for(let w=1;w<=E;w++)e.tick(D-m+m*w/E,m/E);if(n.tick(e,m),p&&r){try{O(),r.filterVideo(n,e.now),n.updateVideoBlend(e,m,r.lastMediaVersion===n.videoVersion);const w=h&&e.state==="Idle"&&e.flip>=1;(!w||l>=Re)&&(r.render(V,e,n,Math.min(w?.025:.12,g)),r.lastMediaVersion===n.videoVersion&&n.videoDrawn(),o&&n.videoAlpha>0&&!n.videoFailed&&(o=!1,M()),Re=l+30,c||(c=!0,P("首帧已绘制"),performance.mark("childhood-first-frame"),n.warmSelected(e.id),v(360)))}catch(w){r.kind!=="Canvas 2D"?X(w.message):I.has(-1)||(I.add(-1),P(w.message),M("画面暂不可用 / Retry available",!0))}dt(e,n),ht(n.bands)}_e(),ne&&l>=Ee&&(d["diagnostic-log"].textContent=L(),Ee=l+700),de=requestAnimationFrame(Te)}de=requestAnimationFrame(Te),document.addEventListener("visibilitychange",()=>{document.hidden||B()}),window.addEventListener("pagehide",l=>{x==null||x.stop(),d.camera.textContent="开启摄像头",d.debug.hidden=!0,!l.persisted&&(u=!0,z(),clearTimeout(y),cancelAnimationFrame(de),r.destroy(),n.destroy())}),await ae()}ft().catch(a=>{P(a.message),ne&&(d["diagnostic-log"].textContent=te.join(`
`)),d.welcome.hidden=!0,d.fatal.hidden=!1,d.fatal.textContent="无法启动记忆系统 / Unable to initialize · "+a.message,d["loading-text"].textContent="加载失败 / Loading failed",d.retry.hidden=!1,d.retry.onclick=()=>location.reload()});export{Ne as _};
