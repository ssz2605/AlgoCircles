import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock, Target, Users, X } from 'lucide-react';
import { api } from '../lib/api';
import type { User } from '../lib/types';
import { AvatarStack, Button, Card, EmptyState, Page, Skeleton } from '../components/ui';
import { useToast } from '../components/toast';

interface Preview { id: string; name: string; goal: string; weeklyTarget: number; members: User[]; full: boolean; myStatus: string | null }

export default function JoinPage() {
  const { code } = useParams();
  const [p, setP] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  useEffect(() => { api<Preview>(`/circles/invite/${code}`).then(setP).catch((e) => setError(e.message)); }, [code]);

  if (error) return <EmptyState icon={<X className="size-5" />} title="Invite not found" body={error} action={<Link to="/app"><Button variant="secondary">Back home</Button></Link>} />;
  if (!p) return <Skeleton className="h-72 max-w-lg mx-auto" />;

  const request = async () => {
    setLoading(true);
    try {
      const r = await api<{ status: string }>(`/circles/invite/${code}/join`, { method: 'POST' });
      if (r.status === 'approved') nav(`/circles/${p.id}`);
      else { setP({ ...p, myStatus: 'pending' }); toast('Request sent. The owner will review it.'); }
    } catch (e) { toast((e as Error).message, 'error'); } finally { setLoading(false); }
  };

  return (
    <Page className="max-w-lg mx-auto">
      <p className="label text-center">You’re invited to</p>
      <Card className="mt-4 p-7 text-center dots">
        <h1 className="font-serif text-4xl">{p.name}</h1>
        <p className="mt-3 text-dim inline-flex items-center gap-1.5"><Target className="size-4 text-lime" /> {p.goal}</p>
        <div className="mt-6 flex justify-center"><AvatarStack users={p.members} size={36} max={6} /></div>
        <p className="mt-3 text-sm text-faint flex items-center justify-center gap-4">
          <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {p.members.length}/6</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" /> {p.weeklyTarget}× a week</span>
        </p>
        <div className="mt-8">
          {p.myStatus === 'approved' ? <Link to={`/circles/${p.id}`}><Button className="w-full">Open circle</Button></Link>
            : p.myStatus === 'pending' ? <Button className="w-full" variant="secondary" disabled>Request pending</Button>
            : p.full ? <Button className="w-full" variant="secondary" disabled>This circle is full</Button>
            : <Button className="w-full" onClick={request} loading={loading}>Ask to join</Button>}
        </div>
        <p className="text-xs text-faint mt-3">The owner approves every new member.</p>
      </Card>
    </Page>
  );
}
