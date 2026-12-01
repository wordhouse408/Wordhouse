import { useLearner } from '../../store/learner';
import { NotYet } from '../components/Status';

export function World() {
  const p = useLearner((s) => s.profile);
  return (
    <>
      <h1>Your mansion</h1>
      <div className="card">
        <p>
          You hold 🪙 {p.wallet.coins} coins and 🧱 {p.wallet.bricks} skill bricks. Your {p.mansion.owned.length} furniture item{p.mansion.owned.length === 1 ? '' : 's'} and {p.mansion.milestones.length} milestone{p.mansion.milestones.length === 1 ? '' : 's'} from the current app are saved in your profile.
        </p>
      </div>
      <NotYet what="Rooms, furniture shop, building stages and celebrations" release="R3" />
    </>
  );
}
