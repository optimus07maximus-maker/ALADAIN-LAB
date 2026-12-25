insert into public.profiles (id)
select u.id
from auth.users u
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
select u.id, 'user'
from auth.users u
on conflict (user_id, role) do nothing;
