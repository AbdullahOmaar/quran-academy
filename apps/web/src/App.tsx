import Landing from './screens/Landing';
import Login from './screens/Login';
import Profiles from './screens/Profiles';
import Demo from './screens/Demo';
import Booking from './screens/Booking';
import Account from './screens/Account';
import AdminTeachers from './screens/AdminTeachers';
import SessionRoom from './screens/SessionRoom';
import Guardian from './screens/Guardian';
import Wallet from './screens/Wallet';
import Admin from './admin/Admin';
import Secondary from './screens/Secondary';
import Tasks from './screens/Tasks';
import Gallery from './screens/Gallery';
import WirdRecordLive from './screens/WirdRecordLive';
import EvaluationRecord from './screens/EvaluationRecord';
import { LearningCalendar, ChatWorkspace, AdminOperations } from './screens/LearningWorkspace';

export default function App() {
  const query = new URLSearchParams(window.location.search);
  const page = query.has('login') ? 'login'
    : query.has('admin-operations') ? 'admin-operations'
    : query.has('calendar') ? 'calendar'
    : query.has('evaluations') ? 'evaluations'
    : query.has('chat') ? 'chat'
    : query.has('admin') ? 'admin'
    : query.has('profile') ? 'profiles'\n    : query.has('profiles') || query.has('student') || query.has('teacher') || query.has('student-home') ? 'profiles'
    : query.has('demo') ? 'demo'
    : query.has('booking') ? 'booking'
    : query.has('wird-record') ? 'wird-record'
    : query.has('account') ? 'account'
    : query.has('admin-teachers') ? 'admin-teachers'
    : query.has('session') ? 'session'
    : query.has('guardian') ? 'guardian'
    : query.has('wallet') ? 'wallet'
    : query.has('notifications') ? 'notifications'
    : query.has('settings') ? 'settings'
    : query.has('help') ? 'help'
    : query.has('gallery') ? 'gallery'
    : query.has('task') ? 'task'
    : 'landing';
  switch (page) {
    case 'login': return <Login />;
    case 'admin': return <Admin />;
    case 'admin-operations': return <AdminOperations />;
    case 'profiles': return <Profiles />;
    case 'calendar': return <LearningCalendar />;
    case 'evaluations': return <EvaluationRecord />;
    case 'chat': return <ChatWorkspace />;
    case 'demo': return <Demo />;
    case 'booking': return <Booking />;
    case 'wird-record': return <WirdRecordLive />;
    case 'account': return <Account />;
    case 'admin-teachers': return <AdminTeachers />;
    case 'session': return <SessionRoom />;
    case 'guardian': return <Guardian />;
    case 'wallet': return <Wallet />;
    case 'notifications': return <Secondary page="notifications" />;
    case 'settings': return <Secondary page="settings" />;
    case 'help': return <Secondary page="help" />;
    case 'gallery': return <Gallery />;
    case 'task': return <Tasks page={query.get('task') ?? ''} />;
    default: return <Landing />;
  }
}
