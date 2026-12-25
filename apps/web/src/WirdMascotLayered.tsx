import mascotArtwork from './assets/mascot/wird-mascot-approved.webp'
import './WirdMascotLayered.css'

const silhouette = 'M420 500 C380 500 370 530 380 590 L420 920 C380 900 340 840 300 780 L260 700 C235 660 210 650 190 680 C170 715 190 755 220 800 L340 980 C360 1005 390 1020 420 1020 L350 1190 L280 1350 L370 1415 L470 1280 L470 1460 C470 1515 500 1550 555 1560 L610 1560 C650 1550 660 1510 650 1460 L650 1430 L840 1430 L840 1470 C820 1520 850 1555 900 1560 L960 1550 C1000 1530 1010 1495 990 1450 L970 1370 L1030 1190 L1080 1110 C1120 1050 1100 1000 1050 980 L1010 930 L1080 870 L1110 810 L1080 770 L1030 820 L980 590 C975 530 945 500 900 500 Z'
const wavingArm = 'M420 1015 C385 985 350 930 315 875 L225 800 C195 760 175 720 195 680 C215 645 245 650 270 680 L350 785 L355 700 C355 660 380 635 410 645 C445 655 455 690 445 730 L435 805 L490 900 L485 980 Z'
const pencilArm = 'M965 900 C985 860 1015 835 1045 850 L1085 800 L1110 815 L1090 930 L1070 1065 C1055 1110 1020 1150 985 1140 L945 1080 L930 1000 Z'
const scarfTail = 'M430 1000 C395 1060 355 1150 320 1230 L270 1350 L350 1400 L420 1320 L490 1160 Z'
const scarfFront = 'M410 965 C500 1010 585 1040 690 1045 C810 1050 915 1010 1000 955 L1030 1080 C930 1170 820 1200 700 1200 C580 1200 480 1160 400 1110 Z'
const eyes = 'M510 735 C565 690 625 675 700 680 C775 675 850 690 905 735 L900 915 C850 960 775 980 700 975 C625 980 560 960 510 915 Z'
const pages = 'M455 1320 C570 1360 850 1360 985 1315 L1000 1450 C850 1510 570 1510 445 1450 Z'
const cover = 'M420 500 C390 500 370 530 380 590 L430 1210 C438 1290 475 1350 540 1365 L870 1365 C935 1350 972 1290 980 1210 L950 590 C960 530 940 500 900 500 Z'

export type WirdMascotLayeredVariant = 'home' | 'student' | 'teacher' | 'loading' | 'empty' | 'achievement'

export default function WirdMascotLayered({variant='home'}:{variant?:WirdMascotLayeredVariant}){
  const home=variant==='home'
  return <span className={'wird-mascot-layered wird-mascot-layered--'+variant} aria-hidden="true" data-wird-layered-mascot={variant}>
    <svg viewBox={home?'0 0 1408 1760':'180 430 940 1170'} aria-hidden="true" focusable="false">
      <defs>
        <mask id="wird-mascot-silhouette" maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={silhouette} fill="white"/>
          <path d="M485 925 C520 885 540 870 570 875 L570 1000 L470 1010 Z" fill="black"/>
          <path d="M930 1120 L1010 1120 L980 1240 L900 1215 Z" fill="black"/>
        </mask>
        <mask id="wird-mascot-cover" maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={cover} fill="white"/>
          <path d={wavingArm} fill="black"/>
          <path d={pencilArm} fill="black"/>
          <path d={scarfTail} fill="black"/>
          <path d={scarfFront} fill="black"/>
          <path d={eyes} fill="black"/>
          <path d={pages} fill="black"/>
        </mask>
        <mask id="wird-mascot-body" maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={silhouette} fill="white"/>
          <path d={cover} fill="black"/>
          <path d={wavingArm} fill="black"/>
          <path d={pencilArm} fill="black"/>
          <path d={scarfTail} fill="black"/>
          <path d={scarfFront} fill="black"/>
          <path d={eyes} fill="black"/>
          <path d={pages} fill="black"/>
        </mask>
        <clipPath id="wird-mascot-wave-clip"><path d={wavingArm}/></clipPath>
        <clipPath id="wird-mascot-pencil-clip"><path d={pencilArm}/></clipPath>
        <clipPath id="wird-mascot-scarf-tail-clip"><path d={scarfTail}/></clipPath>
        <clipPath id="wird-mascot-scarf-front-clip"><path d={scarfFront}/></clipPath>
        <clipPath id="wird-mascot-eyes-clip"><path d={eyes}/></clipPath>
        <clipPath id="wird-mascot-pages-clip"><path d={pages}/></clipPath>
      </defs>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-body)" className="wird-mascot-layer wird-mascot-layer--body"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-cover)" className="wird-mascot-layer wird-mascot-layer--cover"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-wave-clip)" className="wird-mascot-layer wird-mascot-layer--wave"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-pencil-clip)" className="wird-mascot-layer wird-mascot-layer--pencil"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-scarf-tail-clip)" className="wird-mascot-layer wird-mascot-layer--scarf-tail"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-scarf-front-clip)" className="wird-mascot-layer wird-mascot-layer--scarf-front"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-eyes-clip)" className="wird-mascot-layer wird-mascot-layer--eyes"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask="url(#wird-mascot-silhouette)" clipPath="url(#wird-mascot-pages-clip)" className="wird-mascot-layer wird-mascot-layer--pages"/>
    </svg>
  </span>
}
