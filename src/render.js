import * as T from 'three'
import {
  scene,
  time,
  shadows,
  lights,
  glows,
  steam,
  canvas,
  texture,
  rand,
  groups,
} from './model.js'
import { scale } from './walk.js'
const noise = canvas(512)
const raw = noise.createImageData(512, 512)
for (let i = 0; i < raw.data.length; i += 4) {
  raw.data[i] = rand(0, 256)
  raw.data[i + 1] = rand(0, 256)
  raw.data[i + 2] = rand(0, 256)
  raw.data[i + 3] = 255
}
noise.putImageData(raw, 0, 0)
const grain = texture(noise)
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.minFilter = T.LinearMipMapLinearFilter
const common = {
  t: time,
  grain: { value: grain },
  ao: { value: texture(shadows) },
  grid: { value: null },
}
const noiseShader = `
uniform sampler2D grain;
uniform float t;
float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n(vec2 v){return texture2D(grain,v/512.).r;}
float fb(vec2 v){return .5*n(v)+.27*n(v*2.13)+.15*n(v*4.7)+.08*n(v*11.4);}
vec3 mist(vec3 col,float d,vec3 dir){
 float f=1.-exp(-pow(d*.0162,1.55));
 return mix(col,mix(vec3(.20,.245,.36),vec3(.34,.34,.42),clamp(.42-dir.y*4.,0.,1.)),f);
}
`
// 每两米一个采样格，缓存附近八盏灯。避免为每只纸灯单开绘制通道。
function lightMap() {
  const data = new Float32Array(64 * 8 * 96 * 4)
  for (let i = 0; i < 64 * 96; i++) {
    const x = (i % 64) * 2 - 63,
      z = Math.floor(i / 64) * 2 - 39
    const near = []
    for (const l of lights) {
      const d = (l[0] - x) ** 2 + (l[2] - z) ** 2
      if (d < 64) near.push([l, d / l[3]])
    }
    near.sort((a, b) => a[1] - b[1])
    for (let k = 0; k < Math.min(8, near.length); k++)
      data.set(near[k][0], 32 * i + 4 * k)
  }
  const map = new T.DataTexture(data, 512, 96, T.RGBAFormat, T.FloatType)
  map.needsUpdate = true
  common.grid.value = map
}
export function surface(map) {
  return new T.ShaderMaterial({
    uniforms: {
      ...common,
      paint: { value: map || null },
      gaze: { value: new T.Vector2() },
    },
    side: T.DoubleSide,
    defines: map ? { PAINT: 1 } : {},
    vertexShader: `
 uniform float t;
 attribute vec4 tint;
 varying vec3 p,N;
 varying vec4 C;
 varying vec2 v;
 void main(){
 mat4 world=modelMatrix;
 #ifdef USE_INSTANCING
 world=world*instanceMatrix;
 #endif
 p=(world*vec4(position,1.)).xyz;
 N=mat3(world)*normal; C=tint; v=uv;
 if(C.a==3.)p.x+=.013*sin(t*5.7+p.z*4.)*uv.y;
 if(C.a==4.){p.x+=.044*sin(3.6*p.z+p.y*3.+t*1.75)*uv.y;p.z+=.046*cos(5.*p.x+p.y*2.+t)*uv.y;}
 if(C.a==5.){p.xz+=vec2(.076,.04)*sin(p.y*2.+t*1.3+p.x*.68);}
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:
      noiseShader +
      `
 varying vec3 p,N;
 varying vec4 C;
 varying vec2 v;
 uniform sampler2D paint,grid,ao;
 uniform vec2 gaze;
 void main(){
 vec3 norm=normalize(N);vec3 ray=p-cameraPosition;float d=length(ray);ray/=d;
 if(dot(norm,ray)>0.)norm=-norm;
 vec3 col=C.rgb;
 float k=C.a;
 #ifdef PAINT
 vec2 ink=v;
 if(k==4.&&gl_FrontFacing) ink.x=(floor(v.x*16.)*2.+1.)/16.-v.x;
 vec4 pic=texture2D(paint,ink);
 if(pic.a<.35)discard;
 col*=pic.rgb;
 #endif
 vec2 uv=p.xz+p.y*vec2(.79,1.3);
 float grit=n(uv*145.);
 float rough=fb(uv*4.);
 float stain=.8+.26*rough+.14*grit;
 float spec=0.;
 float occlusion=1.;
 if(k==0.){
  float stripes=n(vec2((p.x+p.z*.39)*54.,p.y*2.1)+rough*.6);
  if(abs(norm.y)>.86)stripes=n(vec2(p.z*36.,p.x*3.)+rough*.6);
  stain*=.83+.21*stripes+.12*n(vec2(p.x*2.,(p.y+p.z)*71.));
 }else if(k==1.||k==8.){
  vec2 stone=k==8.?vec2(p.x,p.z):vec2(p.x+p.z,p.y);
  float slab=1.;
  if(k==8.){
   occlusion=texture2D(ao,vec2((p.x+48.)/96.,1.-(p.z+36.)/192.)).r;
   bool deck=abs(p.z)<12.;
   bool street=abs(p.x)<7.8&&p.z>17.;
   vec2 s=stone/(deck?vec2(1.16,.64):vec2(.78,.39));
   if(street)s=vec2(p.z,p.x)/vec2(1.03,.47);
   s+=.014*vec2(rough,grit);s.x+=floor(s.y)*.5;
   vec2 f=abs(fract(s)-.5);
   float edge=min((.5-f.x)*1.9,.5-f.y);
   slab=hash(floor(s));
   float fade=1.-smoothstep(9.,29.,d);
   float lines=.58+.42*smoothstep(.001,.018,edge)+.19*smoothstep(.015,.024,edge)*(1.-smoothstep(.024,.04,edge));
   float pathwear=smoothstep(.38,.69,fb(p.xz*vec2(1.8,.36)));
   float dirt=smoothstep(.52,.77,fb(p.xz*4.2)+.12*grit);
   stain*=mix(.99,lines,fade)*(.79+.23*slab+.09*pathwear-.18*dirt);
   norm.xz+=(vec2(grit,rough)-.5)*(.17-.11*pathwear);
   norm=normalize(norm);
   if(street)col=mix(col,vec3(.53,.405,.31),smoothstep(.42,.7,fb(p.xz*.53)));
   spec=.08+.48*smoothstep(.36,.75,fb(p.xz*1.85));
  }
  stain*=.7+.36*rough+.23*grit;
 }else if(k==7.){
  stain*=.76+.33*rough;
  spec=.18;
 }
 if(k==13.){spec=.41;stain=.967+.05*rough;}
 if(k==16.){
  vec2 eye=(v-.5)*vec2(46.,42.)-gaze;
  float r=length(eye);
  float ring=1.-smoothstep(5.04,5.69,r);
  vec3 iris=vec3(.276,.161,.093)*(.69+.29*grit+.17*sin(atan(eye.y,eye.x)*24.));
  iris*=.21+.79*smoothstep(2.,3.6,r)*(1.-smoothstep(4.,5.52,r));
  col=mix(vec3(.71,.624,.575)*(.79-.31*smoothstep(.5,4.5,eye.y)),iris,ring);
  col+=vec3(.83,.8,.76)*(1.-smoothstep(.25,1.15,length(eye-vec2(-1.4,1.68))));
  spec=.038;
 }
 if(k==11.){stain=.955+.056*grit;spec=.038;}
 if(k==12.){
   float weft=.5+.5*sin(v.x*511.+v.y*35.)*sin(v.y*343.);
   stain*=.905+.073*n(vec2(v.x*230.,v.y*3.))+.064*grit+.065*weft;
   spec=.009;
 }
 col*=stain;
 vec3 key=normalize(vec3(.4,.84,.31));
 float sky=.623+.39*norm.y+.17*dot(key,norm);
 vec3 ambient=vec3(.415,.51,.765)*sky+vec3(.035,.022,.03);
 if(k==5.)ambient*=1.22;
 if(k==11.)ambient+=vec3(.164,.111,.081);
 if(k==12.)ambient+=vec3(.046,.031,.027);
 vec3 lit=vec3(0.),shine=vec3(0.);
 ivec2 cell=ivec2(clamp(floor((p.xz+vec2(64.,40.))*.5),vec2(0.),vec2(63.,95.)));
 for(int i=0;i<8;i++){
  vec4 bulb=texelFetch(grid,ivec2(cell.x*8+i,cell.y),0);
  vec3 L=bulb.xyz-p;float r=length(L);L/=max(.001,r);
  float strength=bulb.w*(1.-smoothstep(2.,5.4,r))/(1.04+.79*r*r);
  float sunlight=max(0.,dot(norm,L));
  lit+=vec3(1.,.596,.296)*strength*(.41+sunlight*1.64);
  if(spec>0.){
   vec3 H=normalize(L-ray);
   shine+=vec3(1.,.56,.22)*strength*pow(max(0.,dot(norm,H)),18.)*spec*(.8+grit*1.7);
  }
 }
 vec3 result=col*(ambient+lit/(1.+.34*lit.r))+shine;
 if(k==8.) result*=.89;
 if(k==13.)result+=vec3(.16,.2,.22)*pow(1.-abs(dot(ray,norm)),3.);
 if(k==11.)result*=.87;
 if(k==10.)result=col*(.48+.18*norm.y)*vec3(.69,.57,.54);
 float peak=max(result.r,max(result.g,result.b));
 if(peak>.69)result*= (.69+.31*(1.-exp((.69-peak)*3.22)))/peak;
 if(k==1.&&p.y<0.)result*=1.21;
 if(k==3.) result=col*(1.18+.12*sin(t*3.+p.z));
 if(k==6.) result=col*(.88+.26*norm.y+.1*rough+.027*sin(t*5.+p.x)) + vec3(.27,.085,.0)*(1.-abs(norm.y));
 if(k==14.) {
   float threads=.943+.047*sin(v.x*541.)*sin(v.y*273.);
   result=col*threads*(.78+.31*sin(v.y*3.14159)+.068*rough)+vec3(.08,.043,.01);
 }
 if(k==9.) result=col*(.79+.36*vec3(1.,.64,.35)+.16*lit);
 if(k!=8.&&p.y>-.05)result*=.72+.28*smoothstep(0.,.32,p.y);
 result*=.21+.79*occlusion;
 gl_FragColor=vec4(mist(result,d,ray),1.);
 }`,
  })
}
function sky() {
  const dome = new T.Mesh(
    new T.SphereGeometry(190, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: common,
      vertexShader: `varying vec3 way;void main(){way=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader:
        noiseShader +
        `
 varying vec3 way;
 void main(){
 vec3 r=normalize(way);
 float h=max(.001,r.y);
 vec3 sky=mix(vec3(.24,.27,.4),vec3(.024,.067,.17),smoothstep(.0,.68,pow(h,.62)));
 vec2 s=r.xz/(h+.04)*220.;
 float star=hash(floor(s));sky+=smoothstep(.9982,1.,star)*(1.-smoothstep(.05,.32,length(fract(s)-.5)))*.63;
 vec2 co=r.xz/(h+.15)*vec2(4.,12.);
 float fog=fb(co+vec2(t*.04,0.))*smoothstep(.03,.21,h);
 sky+=smoothstep(.44,.8,fog)*vec3(.092,.085,.14);
 float moon=length(r-normalize(vec3(-.21,.282,${document.body?.dataset.fair ? '-1.' : '1.'})));
 sky+=vec3(.47,.462,.411)*(.39*exp(-moon*7.)+.52*exp(-moon*34.)) + vec3(.49,.415,.277)*(.59+.49*fb(r.xy*153.))*(1.-smoothstep(.032,.034,moon));
 gl_FragColor=vec4(sky,1.);
 }`,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = -100
  scene.add(dome)
}
function particles() {
  let pos = [],
    cols = [],
    attributes = []
  function add(x, y, z, r, c, f, offset) {
    pos.push(x, y, z)
    cols.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255)
    attributes.push(r, f, offset)
  }
  for (const [x, y, z, r, c] of glows) {
    add(x, y, z, r * 3.4, c, 0, rand(0, 6))
    add(x, y, z, r, c, 0, rand(0, 6))
  }
  for (const [x, y, z, r] of steam)
    for (let i = 0; i < 15; i++) add(x, y, z, r, 0xfff3dc, 1, i / 15)
  const g = new T.BufferGeometry()
  for (const [k, a] of [
    ['position', pos],
    ['hue', cols],
    ['settings', attributes],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(a, 3))
  let size = { value: 800 }
  const p = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { ...common, size },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `attribute vec3 hue,settings; varying vec4 col;varying float type;
 uniform float size,t;
 void main(){
 vec3 pt=position;type=settings.y;float phase=fract(t*.55+settings.z);
 float r=settings.x;
 float a=.25;
 if(type==1.){
 pt.y+=phase*.8*r;pt.x+=.11*phase*sin(phase*8.+t);pt.z+=.08*cos(t*2.+settings.z*18.);
 r*=.18+phase*.63;a=.22*(1.-phase);
 }else{pt+=normalize(cameraPosition-pt)*min(.29,r*.24);a*=.89+.11*sin(3.*t+settings.z);}
 vec4 mv=viewMatrix*vec4(pt,1.);
 gl_PointSize=clamp(r*size/max(.2,-mv.z),1.,640.);
 col=vec4(hue,a*(1.-smoothstep(22.,58.,-mv.z)));
 gl_Position=projectionMatrix*mv;
 }`,
      fragmentShader:
        noiseShader +
        `varying vec4 col;varying float type;
 void main(){float r=length(gl_PointCoord-.5)*2.;float alpha=pow(max(0.,1.-r),2.4);
 if(type==1.)alpha*=fb(gl_PointCoord*7.+vec2(.1,t))*2.;
 gl_FragColor=vec4(col.rgb,alpha*col.a);}`,
    }),
  )
  scene.add(p)
  return size
}
// 从水下镜像视点再绘一次近岸景物，以扰动投影表现波光。
export function setup(renderer, camera, festival = false) {
  lightMap()
  sky()
  const size = particles(),
    mirror = camera.clone(),
    rt = new T.WebGLRenderTarget(640, 360)
  const proj = new T.Matrix4(),
    water = new T.Mesh(
      new T.PlaneGeometry(festival ? 14 : 260, festival ? 8 : 24),
      new T.ShaderMaterial({
        uniforms: {
          ...common,
          reflected: { value: rt.texture },
          proj: { value: proj },
        },
        vertexShader: `varying vec3 wp;varying vec4 rp;uniform mat4 proj;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;rp=proj*vec4(wp,1.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
        fragmentShader:
          noiseShader +
          `
 uniform sampler2D reflected;varying vec3 wp;varying vec4 rp;
 void main(){
 vec2 q=wp.xz*vec2(1.15,8.4);
 vec2 uv=rp.xy/rp.w*.5+.5;
 float w=fb(q+vec2(-t,t*.59))-.5;
 float u=fb(q*1.75+vec2(t,-t))-.5;
 float wave=w*.091+u*.059;
 vec3 lit=texture2D(reflected,clamp(uv+vec2(u*.022,wave*.88),.002,.998)).rgb;
 vec3 river=vec3(.017,.052,.098)+wave*1.08+lit*vec3(.84,.85,.88);
 river+=smoothstep(.5,.93,lit.r+wave*2.)*vec3(.51,.245,.082)*(.42+.58*fb(q*3.+t));
 river+=vec3(.43,.44,.56)*smoothstep(.048,.085,wave);
 river+=vec3(1.,.47,.14)*smoothstep(.45,.85,lit.r)*.18;river=river/(1.+.79*river.r);gl_FragColor=vec4(mist(river,length(wp-cameraPosition)*.67,vec3(0.)),1.);
 }`,
      }),
    )
  water.rotation.x = -Math.PI / 2
  water.position.y = festival ? 0.14 : scale.water
  scene.add(water)
  let last = -1,
    level = 1
  return {
    resize(mode) {
      level = mode
      const ratio = Math.min(
        devicePixelRatio,
        [0.87, 1.6, 2][mode],
        Math.sqrt(([1, 2, 4][mode] * 1e6) / innerWidth / innerHeight),
      )
      renderer.setPixelRatio(ratio)
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.fov = camera.aspect < 0.85 ? 76 : 65
      camera.updateProjectionMatrix()
      size.value =
        (innerHeight * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360))
      rt.setSize(
        Math.floor(innerWidth * ratio * 0.55),
        Math.floor(innerHeight * ratio * 0.55),
      )
      last = -1
    },
    draw(elapsed) {
      time.value = elapsed
      const pos = camera.position
      for (const [m, detail] of groups) {
        const s = m.geometry.boundingSphere
        m.visible =
          s.center.distanceTo(pos) <
          s.radius + (detail ? [12, 21, 30][level] : [42, 61, 81][level])
      }
      if (Math.abs(pos.z) < 30 && elapsed - last > [0.09, 0.035, 0][level]) {
        last = elapsed
        water.visible = false
        mirror.copy(camera)
        mirror.position.y = 2 * water.position.y - pos.y
        mirror.rotation.x = -camera.rotation.x
        mirror.updateMatrixWorld()
        proj.multiplyMatrices(
          mirror.projectionMatrix,
          mirror.matrixWorldInverse,
        )
        renderer.setRenderTarget(rt)
        renderer.render(scene, mirror)
        renderer.setRenderTarget(null)
        water.visible = true
      }
      renderer.render(scene, camera)
    },
  }
}
