
-- achievements
DROP POLICY IF EXISTS "Users can view their own achievements" ON public.achievements;
DROP POLICY IF EXISTS "Users can insert their own achievements" ON public.achievements;
CREATE POLICY "Users can view their own achievements" ON public.achievements FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own achievements" ON public.achievements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- custom_rewards
DROP POLICY IF EXISTS "Users can view their own rewards" ON public.custom_rewards;
DROP POLICY IF EXISTS "Users can insert their own rewards" ON public.custom_rewards;
DROP POLICY IF EXISTS "Users can update their own rewards" ON public.custom_rewards;
DROP POLICY IF EXISTS "Users can delete their own rewards" ON public.custom_rewards;
CREATE POLICY "Users can view their own rewards" ON public.custom_rewards FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own rewards" ON public.custom_rewards FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own rewards" ON public.custom_rewards FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own rewards" ON public.custom_rewards FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- daily_challenges
DROP POLICY IF EXISTS "Users can view their own challenges" ON public.daily_challenges;
DROP POLICY IF EXISTS "Users can insert their own challenges" ON public.daily_challenges;
DROP POLICY IF EXISTS "Users can update their own challenges" ON public.daily_challenges;
CREATE POLICY "Users can view their own challenges" ON public.daily_challenges FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own challenges" ON public.daily_challenges FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own challenges" ON public.daily_challenges FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- profiles
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- tasks
DROP POLICY IF EXISTS "Users can insert their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can delete their own tasks" ON public.tasks;
CREATE POLICY "Users can insert their own tasks" ON public.tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON public.tasks FOR DELETE TO authenticated USING (auth.uid() = user_id);
