import { useId } from 'react'
import mascotArtwork from './assets/mascot/wird-mascot-approved.webp'
import './WirdMascotLayered.css'

const silhouette = 'M420 500 C380 500 370 530 380 590 L420 920 C380 900 340 840 300 780 L260 700 C235 660 210 650 190 680 C170 715 190 755 220 800 L340 980 C360 1005 390 1020 420 1020 L350 1190 L280 1350 L370 1415 L470 1280 L470 1460 C460 1530 470 1605 510 1640 C540 1665 590 1670 620 1645 C650 1620 660 1555 650 1460 L650 1430 L840 1430 L840 1470 C820 1540 825 1605 860 1640 C890 1665 935 1670 970 1645 C1000 1620 1005 1555 990 1450 L970 1370 L1030 1190 L1080 1110 C1120 1050 1100 1000 1050 980 L1010 930 L1080 870 L1110 810 L1080 770 L1030 820 L980 590 C975 530 945 500 900 500 Z'
const wavingArm = 'M420 1015 C385 985 350 930 315 875 L225 800 C195 760 175 720 195 680 C215 645 245 650 270 680 L350 785 L355 700 C355 660 380 635 410 645 C445 655 455 690 445 730 L435 805 L490 900 L485 980 Z'
const pencilArm = 'M965 900 C985 860 1015 835 1045 850 L1085 800 L1110 815 L1090 930 L1070 1065 C1055 1110 1020 1150 985 1140 L945 1080 L930 1000 Z'
const scarfTail = 'M430 1000 C395 1060 360 1130 330 1210 L270 1350 L350 1415 L430 1330 L490 1170 Z'
const scarfFront = 'M410 945 C500 995 585 1025 690 1030 C810 1035 915 995 1000 940 L1030 1065 C930 1150 820 1180 700 1180 C580 1180 480 1140 400 1095 Z'
const eyes = 'M520 785 C550 745 625 740 680 780 C692 820 680 865 650 885 C610 900 550 890 520 850 Z M730 780 C770 740 850 745 890 785 L885 850 C855 900 790 900 750 880 C725 850 720 815 730 780 Z'
const pages = 'M455 1245 C570 1280 850 1280 985 1240 L1000 1395 C850 1450 570 1450 445 1395 Z'
const cover = 'M420 500 C390 500 370 530 380 590 L425 1100 C435 1185 475 1250 540 1270 L870 1270 C935 1250 975 1185 985 1100 L950 590 C960 530 940 500 900 500 Z'

export type WirdMascotLayeredVariant = 'home' | 'student' | 'teacher' | 'loading' | 'empty' | 'achievement'

export default function WirdMascotLayered({variant='home'}:{variant?:WirdMascotLayeredVariant}){
  const home=variant==='home'
  const id=useId().replace(/:/g,'')
  return <span className={'wird-mascot-layered wird-mascot-layered--'+variant} aria-hidden="true" data-wird-layered-mascot={variant}>
    <svg viewBox={home?'0 0 1408 1760':'154 430 992 1240'} aria-hidden="true" focusable="false">
      <defs>
        <mask id={id+'-silhouette'} maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={silhouette} fill="white"/>
          <path d="M485 925 C520 885 540 870 570 875 L570 1000 L470 1010 Z" fill="black"/>
          <path d="M930 1120 L1010 1120 L980 1240 L900 1215 Z" fill="black"/>
          <path d="M650 1450 L840 1450 L840 1660 L650 1660 Z" fill="black"/>
        </mask>
        <mask id={id+'-cover'} maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={cover} fill="white"/>
          <path d={wavingArm} fill="black"/>
          <path d={pencilArm} fill="black"/>
          <path d={scarfTail} fill="black"/>
          <path d={scarfFront} fill="black"/>
          <path d={eyes} fill="black"/>
          <path d={pages} fill="black"/>
        </mask>
        <mask id={id+'-body'} maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="1760">
          <rect width="1408" height="1760" fill="black"/>
          <path d={silhouette} fill="white"/>
          <path d={cover} fill="black"/>
          <path d={wavingArm} fill="black"/>
          <path d={pencilArm} fill="black"/>
          <path d={scarfTail} fill="black"/>
          <path d={scarfFront} fill="black"/>
          <path d={eyes} fill="black"/>
          <path d={pages} fill="black"/>
          <path d="M650 1450 L840 1450 L840 1660 L650 1660 Z" fill="black"/>
        </mask>
        <clipPath id={id+'-wave-clip'}><path d={wavingArm}/></clipPath>
        <clipPath id={id+'-pencil-clip'}><path d={pencilArm}/></clipPath>
        <clipPath id={id+'-scarf-tail-clip'}><path d={scarfTail}/></clipPath>
        <clipPath id={id+'-scarf-front-clip'}><path d={scarfFront}/></clipPath>
        <clipPath id={id+'-eyes-clip'}><path d={eyes}/></clipPath>
        <clipPath id={id+'-pages-clip'}><path d={pages}/></clipPath>
      </defs>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-body)'} className="wird-mascot-layer wird-mascot-layer--body"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-cover)'} className="wird-mascot-layer wird-mascot-layer--cover"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-wave-clip)'} className="wird-mascot-layer wird-mascot-layer--wave"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-pencil-clip)'} className="wird-mascot-layer wird-mascot-layer--pencil"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-scarf-tail-clip)'} className="wird-mascot-layer wird-mascot-layer--scarf-tail"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-scarf-front-clip)'} className="wird-mascot-layer wird-mascot-layer--scarf-front"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-eyes-clip)'} className="wird-mascot-layer wird-mascot-layer--eyes"/>
      <image href={mascotArtwork} width="1408" height="1760" preserveAspectRatio="none" mask={'url(#'+id+'-silhouette)'} clipPath={'url(#'+id+'-pages-clip)'} className="wird-mascot-layer wird-mascot-layer--pages"/>
    </svg>
  </span>
}
