/**
 * La colonne d'images qui se cintre (pages « Qui sommes-nous ? » et « Réalisations »).
 *
 * Rendu WebGL, sans bibliothèque : chaque image est un rectangle découpé en
 * fines bandes horizontales. La largeur de chaque bande dépend de sa hauteur à
 * l'écran : `bend` > 0 bombe la colonne au milieu (tonneau), `bend` < 0 la
 * resserre (sablier), `bend` = 0 la laisse parfaitement droite. L'image suit
 * la déformation, comme imprimée sur une feuille que l'on courbe.
 *
 * Ce module ne fait que dessiner : positions, vitesses et défilement sont
 * calculés par la page.
 */
export interface Carte { src: string }

/** Une image à dessiner : rang dans `cartes`, centre et taille en pixels CSS dans la scène. */
export interface Vue { i: number; x: number; y: number; w: number; h: number; alpha: number }

export interface Colonne {
  /** Ajuste le canevas à sa taille affichée. */
  taille(): void;
  dessiner(vues: readonly Vue[], bend: number): void;
  /** Remplace l'image d'une carte par l'image courante d'une vidéo (à appeler à chaque image). */
  video(i: number, el: HTMLVideoElement): void;
  detruire(): void;
}

const BANDES = 28;

const VERT = `
attribute vec2 a;
uniform vec2 uRes;
uniform vec4 uBox;
uniform float uBend;
varying vec2 v;
void main(){
  float py = uBox.y + (a.y - .5) * uBox.w;
  float s = py / uRes.y * 2. - 1.;
  float k = 1. + uBend * (.5 - s * s);
  float px = uBox.x + a.x * uBox.z * k;
  v = vec2(a.x + .5, a.y);
  gl_Position = vec4(px / uRes.x * 2. - 1., 1. - py / uRes.y * 2., 0., 1.);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform float uAlpha;
uniform float uPret;
uniform vec3 uFond;
varying vec2 v;
void main(){
  vec4 c = mix(vec4(uFond, 1.), texture2D(uTex, v), uPret);
  gl_FragColor = c * uAlpha;
}`;

export function creerColonne(canvas: HTMLCanvasElement, cartes: readonly Carte[], fond: [number, number, number] = [0.93, 0.91, 0.88]): Colonne | null {
  const opts: WebGLContextAttributes = { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' };
  const gl2 = canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null;
  const gl = (gl2 ?? canvas.getContext('webgl', opts)) as WebGLRenderingContext | null;
  if (!gl) return null;

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  // Un rectangle en bandes : deux sommets par ligne, dessinés en ruban.
  const pts = new Float32Array((BANDES + 1) * 4);
  for (let r = 0; r <= BANDES; r++) pts.set([-0.5, r / BANDES, 0.5, r / BANDES], r * 4);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes');
  const uBox = u('uBox');
  const uBend = u('uBend');
  const uAlpha = u('uAlpha');
  const uPret = u('uPret');
  gl.uniform3f(u('uFond'), fond[0], fond[1], fond[2]);
  gl.uniform1i(u('uTex'), 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let mort = false;
  const pret: boolean[] = cartes.map(() => false);
  const texs = cartes.map((c, i) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (c.src) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (mort) return;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        // Réduction propre (pas de scintillement) quand le navigateur sait le faire sur toute taille d'image.
        if (gl2) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        }
        pret[i] = true;
      };
      img.src = c.src;
    }
    return t;
  });

  let W = 0;
  let H = 0;
  const taille = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    const w = Math.round(W * dpr);
    const h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };
  taille();

  const perdu = (e: Event) => {
    e.preventDefault();
    mort = true;
  };
  canvas.addEventListener('webglcontextlost', perdu);

  return {
    taille,
    dessiner(vues, bend) {
      if (mort) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uBend, bend);
      for (const q of vues) {
        if (q.alpha <= 0.003) continue;
        gl.bindTexture(gl.TEXTURE_2D, texs[q.i]);
        gl.uniform4f(uBox, q.x, q.y, q.w, q.h);
        gl.uniform1f(uAlpha, q.alpha);
        gl.uniform1f(uPret, pret[q.i] ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (BANDES + 1) * 2);
      }
    },
    video(i, el) {
      if (mort || el.readyState < 2) return;
      gl.bindTexture(gl.TEXTURE_2D, texs[i]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
      pret[i] = true;
    },
    detruire() {
      mort = true;
      canvas.removeEventListener('webglcontextlost', perdu);
      for (const t of texs) gl.deleteTexture(t);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
