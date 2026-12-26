// Two opposed strip lights. Use the same view-space normals for the coat
// and skin. Desaturate in linear light while preserving relative luminance.
export const rimLight = `
uniform vec2 rimLight;
uniform vec3 rimLeft,rimRight;
vec3 rimColor(vec3 n, float edge) {
  float wing=dot(n,cabinRight);
  vec3 tone=mix(rimLeft,rimRight,smoothstep(-.4,.4,wing));
  vec3 spill=mix(screenLight,screenRight,smoothstep(-.5,.5,wing));
  tone=mix(tone,spill/max(.09,max(spill.r,max(spill.g,spill.b))),.68*min(1.,cinemaDim));
  vec3 neutral=vec3(dot(tone,vec3(.2126,.7152,.0722)));
  return mix(neutral,tone,rimLight.y)*rimLight.x*(.52+.48*abs(wing))*edge;
}`
