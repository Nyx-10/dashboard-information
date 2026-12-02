-- Polisi RLS Supabase: Hadkan laporan pengumuman (type = 'info') kepada Admin & Super Admin sahaja.
-- Pengguna biasa hanya dibenarkan menambah laporan 'lost' dan 'found'.

DROP POLICY IF EXISTS "Allow authenticated insert items" ON public.items;
DROP POLICY IF EXISTS "Restrict info announcements to admin" ON public.items;

CREATE POLICY "Restrict info announcements to admin"
ON public.items
FOR INSERT
TO authenticated
WITH CHECK (
  type IN ('lost', 'found')
  OR (
    type = 'info'
    AND EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND lower(replace(coalesce(p.role, ''), ' ', '')) IN ('admin', 'superadmin')
    )
  )
);
