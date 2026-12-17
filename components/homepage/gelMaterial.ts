import { Color, ShaderMaterial, Vector2 } from "three";

// Positions and the spring live in view space, so pulling left still feels
// like pulling left while a tilted or spinning role is facing the camera.
export function syrup(hex: string, soft = false) {
  return new ShaderMaterial({
    uniforms: {
      tint: { value: new Color(hex).convertLinearToSRGB() },
      incoming: { value: new Color(hex).convertLinearToSRGB() },
      blend: { value: 0 },
      pull: { value: new Vector2() },
      contact: { value: new Vector2() },
      clock: { value: 0 },
      press: { value: 0 },
      soft: { value: soft ? 1 : 0 },
    },
    transparent: soft,
    vertexShader: `
   varying vec3 n;
   varying vec3 local;
   varying vec3 view;
   uniform float clock,press,soft;
   uniform vec2 pull,contact;
   vec3 deform(vec3 q){
    vec2 delta=q.xy-contact;
    float distance2=dot(delta,delta);
    float pin=exp(-distance2*3.8);
    float wobble=sin(5.*q.x+clock*3.)*sin(4.*q.y-clock*2.4);
    float ripple=sin(sqrt(distance2+.001)*11.-clock*12.)*length(pull)*.055;
    // Stretch the facing surface toward the drag while leaving the far rim anchored.
    vec2 axis=pull/max(.001,length(pull));
    float shoulder=exp(-4.5*pow(abs(dot(q.xy,vec2(-axis.y,axis.x))),2.))
      *smoothstep(-.08,.52,dot(q.xy,axis));
    q.xy+=pull*(.06+pin*.39+shoulder*.65);
    q.xy*=1.+.018*wobble+ripple;
    q.z+=.014*wobble-.17*pin*press+ripple;
    return q;
   }
   void main(){
    vec3 q=(modelViewMatrix*vec4(position,1.)).xyz;
    n=normalize(normalMatrix*normal);
    if(soft>.5){
     vec3 axis=abs(n.z)>.95?vec3(0,1,0):vec3(0,0,1);
     vec3 t=normalize(cross(axis,n));
     vec3 b=cross(n,t);
     vec3 v=deform(q);
     n=normalize(cross(deform(q+.006*t)-v,deform(q+.006*b)-v));
     q=v;
    }
    view=q;
    local=position;
    gl_Position=projectionMatrix*vec4(q,1.);
   }`,
    fragmentShader: `
   varying vec3 n;
   varying vec3 local;
   varying vec3 view;
   uniform vec3 tint,incoming;
   uniform float blend;
   uniform float soft;
   float box(vec2 uv,vec2 size,float radius){
    vec2 d=abs(uv)-size;
    float edge=length(max(d,0.))+min(max(d.x,d.y),0.);
    return 1.-smoothstep(radius-.016,radius+.016,edge);
   }
   float studio(vec3 ray){
    vec2 p=ray.xy;
    vec2 key=mat2(.94,-.34,.34,.94)*(p-vec2(-.36,.57));
    float light=box(key,vec2(.32,.073),.026)*smoothstep(.06,.45,ray.z);
    float side=box(p-vec2(.87,.17),vec2(.017,.31),.018)*smoothstep(-.2,.25,ray.z);
    float softbox=pow(max(0.,dot(ray,normalize(vec3(-.9,.4,.2)))),18.);
    return light+.72*side+.45*softbox;
   }
   void main(){
    vec3 N=normalize(n);
    // A sloshing boundary advances up the rotating volume.
    float wave=view.y+.12*sin(view.x*5.+blend*6.)+.065*cos(view.x*9.-blend*7.)+.15*N.x;
    float level=mix(-1.65,1.65,blend);
    float wet=1.-smoothstep(level-.18,level+.18,wave);
    vec3 pigment=mix(tint,incoming,wet);
    float meniscus=soft*(1.-smoothstep(.01,.068,abs(wave-level)));
    float facing=clamp(N.z,0.,1.);
    vec3 incident=vec3(0.,0.,-1.);
    vec3 ray=reflect(incident,N);
    vec3 through=refract(incident,N,1./1.39);
    vec3 inner=reflect(through,normalize(vec3(N.xy,-max(.08,N.z))));
    float fresnel=.026+.974*pow(1.-facing,3.);
    float thickness=.25+.85*facing;
    vec3 transmit=exp(-thickness*(1.-pigment)*2.1);
    float pool=smoothstep(.05,.92,-N.y);
    vec3 col=mix(pigment*.88,transmit,.29);
    col=mix(col,pigment+vec3(.055,.058,.08),smoothstep(.64,.99,facing)*.67);
    col*=.86+.2*(1.-smoothstep(-.4,.46,view.y));
    col+=vec3(.16,.14,.14)*pool;
    float rim=1.-smoothstep(.0,.035,abs(facing-.28));
    col*=1.-.31*rim;
    float band=smoothstep(.24,.51,facing)*(1.-smoothstep(.51,.74,facing));
    col=mix(col,col*pigment,.24*band);
    col+=.27*(1.-smoothstep(.0,.043,abs(facing-.18)));
    float refraction=studio(inner);
    col+=pigment*.18*refraction;
    col+=vec3(.14,.105,.18)*pow(max(0.,dot(inner,normalize(vec3(.3,-.7,.65)))),10.);
    col+=.09*vec3(1.,.86,1.)*smoothstep(.5,.93,abs(ray.x));
    col=mix(col,vec3(1.,.96,1.),fresnel*.82);
    float glint=studio(ray);
    col=mix(col,vec3(1.),clamp(glint+.52*pow(max(0.,dot(N,normalize(vec3(-.4,.68,.28)))),16.),0.,1.));
    if(soft>.5){
     // Air pockets remain embedded in the moving volume rather than the screen.
     vec2 uv=local.xy+through.xy*.06;
     vec2 cell=floor(uv*7.);
     float seed=fract(sin(dot(cell,vec2(45.31,82.63)))*438.5);
     vec2 q=fract(uv*7.)-.25-.45*vec2(seed,fract(seed*5.));
     float size=.04+.083*fract(seed*8.);
     float bubble=(1.-smoothstep(size-.016,size+.016,length(q)))*smoothstep(.76,.81,seed);
     col+=bubble*(.3*q.y/size+.5*(1.-smoothstep(.01,.04,length(q-vec2(-.02,.035)))));
    }
    col+=meniscus*.16;
    float alpha=soft>.5?clamp(.57+.34*facing+.27*glint+.2*fresnel,.63,1.):1.;
    gl_FragColor=vec4(col,alpha);
   }`,
  });
}
