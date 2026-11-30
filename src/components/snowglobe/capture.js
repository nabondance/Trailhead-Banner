'use client';

import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { GLOBE_RADIUS, BASE_BOTTOM_Y, SCENE_TOP_Y, SCENE_HALF_WIDTH } from './constants';

/* Exposes a high-resolution capture: temporarily bumps the renderer's pixel
   ratio, renders one frame, snapshots it, then restores the live settings.
   The on-screen buffer is display-sized — reading it directly gives the
   low-res image, so a snapshot needs its own oversized render. */
function SnapshotHelper({ onReady }) {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    if (!onReady) return;
    // `type`/`quality` as for canvas.toBlob. The backdrop fills the whole frame
    // (the page only allows a capture once it has loaded), so a JPEG needs no
    // background of its own.
    const capture = (cb, type, quality, targetWidth = 2160) => {
      // 2160 wide on the 4:5 box → 2160×2700, same as the rewind image
      const canvas = gl.domElement;
      const prevRatio = gl.getPixelRatio();
      gl.setPixelRatio(targetWidth / canvas.clientWidth);
      gl.render(scene, camera);
      canvas.toBlob(cb, type, quality); // grabs the bitmap synchronously, encodes async
      gl.setPixelRatio(prevRatio);
      gl.render(scene, camera);
    };
    onReady({ gl, capture });
  }, [gl, scene, camera, onReady]);

  return null;
}

/* Fit the camera so the whole globe + base is in frame at any container aspect */
// how far the globe sits below the frame's center, as a share of its height
const GLOBE_DROP = 0.06;

function CameraFitter() {
  const { camera, size } = useThree();

  useEffect(() => {
    const midY = (SCENE_TOP_Y + BASE_BOTTOM_Y) / 2;
    const halfH = ((SCENE_TOP_Y - BASE_BOTTOM_Y) / 2) * 1.06;
    const halfW = SCENE_HALF_WIDTH * 1.06;
    const aspect = size.width / size.height;
    const vFov = (camera.fov * Math.PI) / 180;
    const distV = halfH / Math.tan(vFov / 2);
    const distH = halfW / (Math.tan(vFov / 2) * aspect);
    // + GLOBE_RADIUS: the sphere bulges toward the camera, the z=0 plane math ignores that
    const dist = Math.max(distV, distH) + GLOBE_RADIUS;
    // the frame is set by the width, so there is room to spare in height: aim
    // a little above the scene's middle so the globe sits lower, under the
    // title and closer to the bottom edge
    const aimY = midY + GLOBE_DROP * 2 * (dist - GLOBE_RADIUS) * Math.tan(vFov / 2);
    camera.position.set(0, aimY, dist);
    camera.lookAt(0, aimY, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

export { SnapshotHelper, CameraFitter };
