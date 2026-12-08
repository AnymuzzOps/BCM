import { vertex, fragment } from './shader.js';

const names = ['uBack','uSize','uTextureSize','uLight','uBox','uCorners','uTint','uDepth','uBend','uBlur','uSaturation','uSpecular','uTintAmount','uOpacity','uPress'];

export function createRenderer(atlas){
 const gl=atlas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false});
 if(!gl)return null;
 function compile(type,source){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
   const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message);
  }
  return shader;
 }
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=compile(type,source);gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const u=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
 const edge=Math.min(1024,gl.getParameter(gl.MAX_TEXTURE_SIZE));
 atlas.width=atlas.height=edge;
 const texture=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.uniform1i(u.uBack,0);
 return {
  edge,
  backdrop(image){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.uniform2f(u.uTextureSize,image.width,image.height);
  },
  draw(tiles, screen, light){
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform2f(u.uSize,screen.width,screen.height);
   for(const tile of tiles){
    const {x,y,width,height,box,radii,tint,material,pressed}=tile;
    const reflection=tile.light||light;
    gl.uniform2f(u.uLight,reflection.x,reflection.y);
    gl.viewport(x,edge-y-height,width,height);
    gl.uniform4f(u.uBox,...box);
    gl.uniform4fv(u.uCorners,radii);
    gl.uniform3fv(u.uTint,tint);
    gl.uniform1f(u.uDepth,material.depth);
    gl.uniform1f(u.uBend,material.bend);
    gl.uniform1f(u.uBlur,material.blur);
    gl.uniform1f(u.uSaturation,material.saturation);
    gl.uniform1f(u.uSpecular,material.specular);
    gl.uniform1f(u.uTintAmount,material.tint);
    gl.uniform1f(u.uOpacity,material.opacity);
    gl.uniform1f(u.uPress,pressed?1:0);
    gl.drawArrays(gl.TRIANGLES,0,3);
   }
  },
 };
}
