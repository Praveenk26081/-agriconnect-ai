-- ========================================================
-- AGRICONNECT AI - ENTERPRISE ROW LEVEL SECURITY (RLS) POLICIES
-- Granular, multi-tenant security architecture ensuring data isolation
-- ========================================================

-- Helper function to check if current user is an Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- --------------------------------------------------------
-- 1. Profiles & Roles Security
-- --------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view profiles" 
ON public.profiles FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own profile upon registration" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id OR public.is_admin());

-- Role Extension Tables
ALTER TABLE public.farmers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers data viewable by authenticated users" ON public.farmers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Farmers can manage own details" ON public.farmers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.labours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Labour data viewable by authenticated users" ON public.labours FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Labourers can manage own profile" ON public.labours FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers data viewable by verified users" ON public.buyers FOR SELECT USING (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY "Buyers can manage own company details" ON public.buyers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sellers profile viewable by everyone" ON public.sellers FOR SELECT USING (true);
CREATE POLICY "Sellers can manage own store" ON public.sellers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.experts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Experts viewable by everyone" ON public.experts FOR SELECT USING (true);
CREATE POLICY "Experts can manage own credentials" ON public.experts FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

-- --------------------------------------------------------
-- 2. Digital AgriConnect Cards
-- --------------------------------------------------------
ALTER TABLE public.farmer_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmer ID cards viewable by owner or admin" ON public.farmer_cards FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers or Admins manage ID card" ON public.farmer_cards FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.labour_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Labour ID cards viewable by owner or admin" ON public.labour_cards FOR SELECT USING (auth.uid() = labour_id OR public.is_admin());
CREATE POLICY "Labourers or Admins manage Labour card" ON public.labour_cards FOR ALL USING (auth.uid() = labour_id OR public.is_admin());

-- --------------------------------------------------------
-- 3. Farms, Crops & Financials (Strict Isolation)
-- --------------------------------------------------------
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers can view own farms" ON public.farms FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers can create farms" ON public.farms FOR INSERT WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "Farmers can update own farms" ON public.farms FOR UPDATE USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers can delete own farms" ON public.farms FOR DELETE USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers can view own crops" ON public.crops FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Farmers can create crops" ON public.crops FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = farm_id AND farms.farmer_id = auth.uid()));
CREATE POLICY "Farmers can update own crops" ON public.crops FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Farmers can delete own crops" ON public.crops FOR DELETE 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());

ALTER TABLE public.crop_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private expense records for owner" ON public.crop_expenses FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.crop_yields ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private yield records for owner" ON public.crop_yields FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.disease_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers view own disease scans" ON public.disease_reports FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers record disease scan" ON public.disease_reports FOR INSERT WITH CHECK (auth.uid() = farmer_id);

-- --------------------------------------------------------
-- 4. Marketplace & Orders
-- --------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse marketplace products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Sellers can add products" ON public.products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Sellers can update own products" ON public.products FOR UPDATE USING (auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Sellers can delete own products" ON public.products FOR DELETE USING (auth.uid() = seller_id OR public.is_admin());

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers and Sellers can view their own orders" ON public.orders FOR SELECT 
USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Buyers can place orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Sellers or Admins can update order fulfillment" ON public.orders FOR UPDATE 
USING (auth.uid() = seller_id OR public.is_admin())
WITH CHECK (auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Buyers can cancel pending orders" ON public.orders FOR UPDATE 
USING (auth.uid() = buyer_id AND status = 'pending')
WITH CHECK (auth.uid() = buyer_id AND status = 'cancelled');

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payers can view own payments" ON public.payments FOR SELECT USING (auth.uid() = payer_id OR public.is_admin());

-- --------------------------------------------------------
-- 5. Labour Marketplace & Applications
-- --------------------------------------------------------
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse jobs" ON public.jobs FOR SELECT USING (true);
CREATE POLICY "Employers can post jobs" ON public.jobs FOR INSERT WITH CHECK (auth.uid() = employer_id);
CREATE POLICY "Employers can update own jobs" ON public.jobs FOR UPDATE USING (auth.uid() = employer_id OR public.is_admin());

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants and Job posters can view applications" ON public.job_applications FOR SELECT 
USING (auth.uid() = applicant_id OR EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = job_applications.job_id AND jobs.employer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Labourers can apply for jobs" ON public.job_applications FOR INSERT WITH CHECK (auth.uid() = applicant_id);
CREATE POLICY "Employers can update application status" ON public.job_applications FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = job_applications.job_id AND jobs.employer_id = auth.uid()) OR public.is_admin());

-- --------------------------------------------------------
-- 6. Community, Realtime Messages & Notifications
-- --------------------------------------------------------
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Community posts are public" ON public.community_posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update/delete own posts" ON public.community_posts FOR ALL USING (auth.uid() = author_id OR public.is_admin());

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only conversation participants can read messages" ON public.messages FOR SELECT 
USING (auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin());
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notification read state" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- --------------------------------------------------------
-- 7. Government Schemes & IoT Sensors
-- --------------------------------------------------------
ALTER TABLE public.government_schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Government schemes viewable by all" ON public.government_schemes FOR SELECT USING (true);
CREATE POLICY "Only Admins can modify schemes" ON public.government_schemes FOR ALL USING (public.is_admin());

ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers view own sensor readings" ON public.sensor_readings FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensor_readings.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());
