import * as THREE from 'three';

export interface GameTextures {
  paper_washi: THREE.Texture;
  cardboard: THREE.Texture;
  wood_desk: THREE.Texture;
  cutting_mat: THREE.Texture;
  paper_water: THREE.Texture;
}

let cachedTextures: GameTextures | null = null;

function loadTileTexture(loader: THREE.TextureLoader, path: string, repeatX = 1, repeatY = 1): THREE.Texture {
  const tex = typeof document === 'undefined' ? new THREE.Texture() : loader.load(path);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

export function getTextures(): GameTextures {
  if (cachedTextures) return cachedTextures;
  const loader = new THREE.TextureLoader();
  cachedTextures = {
    paper_washi: loadTileTexture(loader, 'assets/textures/paper_washi.png', 1, 1),
    cardboard: loadTileTexture(loader, 'assets/textures/cardboard.png', 1, 1),
    wood_desk: loadTileTexture(loader, 'assets/textures/wood_desk.png', 4, 4),
    cutting_mat: loadTileTexture(loader, 'assets/textures/cutting_mat.png', 4, 4),
    paper_water: loadTileTexture(loader, 'assets/textures/paper_water.png', 6, 6),
  };
  return cachedTextures;
}

export function cloneTiledTexture(base: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const t = base.clone();
  t.needsUpdate = true;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
