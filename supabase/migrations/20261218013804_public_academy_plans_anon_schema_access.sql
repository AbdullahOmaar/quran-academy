-- Allow anonymous visitors to invoke the narrowly scoped active-plan RPC.
-- The function already has an explicit anon EXECUTE grant and returns only active
-- plans; the missing permission was USAGE on the private application schema.
grant usage on schema quran_academy to anon;
grant execute on function quran_academy.public_academy_plans(text) to anon;
