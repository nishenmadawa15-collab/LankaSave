// The half of framer-motion that actually animates: animation, exit, hover/focus/
// press gestures, in-view detection, drag and layout projection. Nothing imports
// this statically — MotionProvider pulls it in with a dynamic import() so the
// bundler keeps it in its own chunk, out of every route's first load. `domMax`
// rather than `domAnimation` because three places animate with `layoutId`
// (SiteHeader's nav underline, ProductExplorer's filter pill, CalculatorWizard's
// deadline preset), and that needs the projection feature.
import { domMax } from "framer-motion";

export default domMax;
