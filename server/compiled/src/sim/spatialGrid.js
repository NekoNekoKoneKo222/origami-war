"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TileSpatialGrid = exports.SpatialGrid = void 0;
exports.segmentIntersectsCircle = segmentIntersectsCircle;
exports.segmentIntersectsAabb = segmentIntersectsAabb;
/**
 * Lightweight 2D XZ-plane Uniform Grid Spatial Hash for O(1) neighborhood queries.
 * Zero per-query heap allocations when callers pass a reusable output array.
 */
class SpatialGrid {
    cellSize;
    invCell;
    cells = new Map();
    pool = [];
    activeKeys = [];
    constructor(cellSize = 4.0) {
        this.cellSize = cellSize;
        this.invCell = 1 / cellSize;
    }
    hash(cx, cz) {
        return ((cx + 512) << 10) | ((cz + 512) & 0x3ff);
    }
    clear() {
        for (let i = 0; i < this.activeKeys.length; i++) {
            const arr = this.cells.get(this.activeKeys[i]);
            if (arr) {
                arr.length = 0;
                this.pool.push(arr);
            }
        }
        this.cells.clear();
        this.activeKeys.length = 0;
    }
    insert(item, pad = 0) {
        const r = (item.radius ?? 0) + pad;
        const minX = Math.floor((item.x - r) * this.invCell);
        const maxX = Math.floor((item.x + r) * this.invCell);
        const minZ = Math.floor((item.z - r) * this.invCell);
        const maxZ = Math.floor((item.z + r) * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const key = this.hash(cx, cz);
                let bucket = this.cells.get(key);
                if (!bucket) {
                    bucket = this.pool.pop() ?? [];
                    this.cells.set(key, bucket);
                    this.activeKeys.push(key);
                }
                bucket.push(item);
            }
        }
    }
    insertAabb(item, halfW, halfD) {
        const minX = Math.floor((item.x - halfW) * this.invCell);
        const maxX = Math.floor((item.x + halfW) * this.invCell);
        const minZ = Math.floor((item.z - halfD) * this.invCell);
        const maxZ = Math.floor((item.z + halfD) * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const key = this.hash(cx, cz);
                let bucket = this.cells.get(key);
                if (!bucket) {
                    bucket = this.pool.pop() ?? [];
                    this.cells.set(key, bucket);
                    this.activeKeys.push(key);
                }
                bucket.push(item);
            }
        }
    }
    /**
     * Collects unique items whose cells overlap the given AABB into `out`.
     */
    queryAabb(minWx, maxWx, minWz, maxWz, out) {
        out.length = 0;
        const minX = Math.floor(minWx * this.invCell);
        const maxX = Math.floor(maxWx * this.invCell);
        const minZ = Math.floor(minWz * this.invCell);
        const maxZ = Math.floor(maxWz * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const bucket = this.cells.get(this.hash(cx, cz));
                if (!bucket)
                    continue;
                for (let i = 0; i < bucket.length; i++) {
                    const item = bucket[i];
                    if (out.indexOf(item) === -1) {
                        out.push(item);
                    }
                }
            }
        }
        return out;
    }
    queryRadius(x, z, radius, out) {
        return this.queryAabb(x - radius, x + radius, z - radius, z + radius, out);
    }
}
exports.SpatialGrid = SpatialGrid;
/**
 * Tile grid supporting incremental insertion and removal of temporary walls
 * (e.g. Behemoth rock walls) without rebuilding the entire map.
 */
class TileSpatialGrid {
    invCell;
    cells = new Map();
    constructor(cellSize = 4.0) {
        this.invCell = 1 / cellSize;
    }
    hash(cx, cz) {
        return ((cx + 512) << 10) | ((cz + 512) & 0x3ff);
    }
    rebuild(tiles) {
        this.cells.clear();
        for (let i = 0; i < tiles.length; i++) {
            this.addTile(tiles[i]);
        }
    }
    addTile(t) {
        const hw = t.w * 0.5;
        const hd = t.d * 0.5;
        const minX = Math.floor((t.x - hw) * this.invCell);
        const maxX = Math.floor((t.x + hw) * this.invCell);
        const minZ = Math.floor((t.z - hd) * this.invCell);
        const maxZ = Math.floor((t.z + hd) * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const key = this.hash(cx, cz);
                let bucket = this.cells.get(key);
                if (!bucket) {
                    bucket = [];
                    this.cells.set(key, bucket);
                }
                if (bucket.indexOf(t) === -1)
                    bucket.push(t);
            }
        }
    }
    removeTile(t) {
        const hw = t.w * 0.5;
        const hd = t.d * 0.5;
        const minX = Math.floor((t.x - hw) * this.invCell);
        const maxX = Math.floor((t.x + hw) * this.invCell);
        const minZ = Math.floor((t.z - hd) * this.invCell);
        const maxZ = Math.floor((t.z + hd) * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const bucket = this.cells.get(this.hash(cx, cz));
                if (!bucket)
                    continue;
                const idx = bucket.indexOf(t);
                if (idx >= 0)
                    bucket.splice(idx, 1);
            }
        }
    }
    queryAabb(minWx, maxWx, minWz, maxWz, out) {
        out.length = 0;
        const minX = Math.floor(minWx * this.invCell);
        const maxX = Math.floor(maxWx * this.invCell);
        const minZ = Math.floor(minWz * this.invCell);
        const maxZ = Math.floor(maxWz * this.invCell);
        for (let cx = minX; cx <= maxX; cx++) {
            for (let cz = minZ; cz <= maxZ; cz++) {
                const bucket = this.cells.get(this.hash(cx, cz));
                if (!bucket)
                    continue;
                for (let i = 0; i < bucket.length; i++) {
                    const item = bucket[i];
                    if (!item.destroyed && out.indexOf(item) === -1) {
                        out.push(item);
                    }
                }
            }
        }
        return out;
    }
}
exports.TileSpatialGrid = TileSpatialGrid;
/**
 * 2D continuous collision detection: closest-point test from segment (ax,az)->(bx,bz) to circle (cx,cz,r).
 */
function segmentIntersectsCircle(ax, az, bx, bz, cx, cz, r) {
    const dx = bx - ax;
    const dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    if (lenSq <= 1e-8) {
        const ex = cx - ax;
        const ez = cz - az;
        return ex * ex + ez * ez <= r * r;
    }
    let t = ((cx - ax) * dx + (cz - az) * dz) / lenSq;
    if (t < 0)
        t = 0;
    else if (t > 1)
        t = 1;
    const px = ax + dx * t - cx;
    const pz = az + dz * t - cz;
    return px * px + pz * pz <= r * r;
}
/**
 * 2D continuous collision detection: slab test for segment (ax,az)->(bx,bz) vs expanded AABB.
 * Returns normalized hit fraction t in [0, 1] or -1 if no intersection.
 */
function segmentIntersectsAabb(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
    const dx = bx - ax;
    const dz = bz - az;
    let tMin = 0;
    let tMax = 1;
    if (Math.abs(dx) < 1e-8) {
        if (ax < minX || ax > maxX)
            return -1;
    }
    else {
        const inv = 1 / dx;
        let t1 = (minX - ax) * inv;
        let t2 = (maxX - ax) * inv;
        if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
        }
        if (t1 > tMin)
            tMin = t1;
        if (t2 < tMax)
            tMax = t2;
        if (tMin > tMax)
            return -1;
    }
    if (Math.abs(dz) < 1e-8) {
        if (az < minZ || az > maxZ)
            return -1;
    }
    else {
        const inv = 1 / dz;
        let t1 = (minZ - az) * inv;
        let t2 = (maxZ - az) * inv;
        if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
        }
        if (t1 > tMin)
            tMin = t1;
        if (t2 < tMax)
            tMax = t2;
        if (tMin > tMax)
            return -1;
    }
    return tMin >= 0 && tMin <= 1 ? tMin : -1;
}
