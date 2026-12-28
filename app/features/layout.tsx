import FeatureNav from '@/components/generic/Features/FeatureNav';

const Layout = ({ children }: { children: React.ReactNode }) => (
  <>
    <FeatureNav />
    {children}
  </>
);

export default Layout;
