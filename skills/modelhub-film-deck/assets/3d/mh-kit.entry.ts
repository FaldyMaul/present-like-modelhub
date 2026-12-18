// Entry file for assets/3d/mh-kit.js: bundles three.js with the ModelHub Galaxy film's scene kit for live use in decks.
// Rebuild from the ModelHub Galaxy film source project (set GALAXY to its motion/original-film-polish folder):
//   npx esbuild mh-kit.entry.ts --bundle --minify --format=iife --alias:@galaxy=$GALAXY --outfile=mh-kit.js
import * as THREE from 'three';
import * as kit from '@galaxy/final-galaxy/source/three/kit';
import {scannerState} from '@galaxy/motion-state.js';
import {buildTowerOpening} from '@galaxy/tower-opening.js';
(window as any).MH = {THREE, kit, scannerState, buildTowerOpening};
