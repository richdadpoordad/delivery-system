import React from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';

const footerLinks = {
  Company:  [{ label:'About Us',href:'#'},{label:'Careers',href:'#'},{label:'Blog',href:'#'},{label:'Press',href:'#'}],
  Partners: [{ label:'Become a Vendor',href:'#'},{label:'Drive with Us',href:'#'},{label:'Merchant Login',href:'#'}],
  Support:  [{ label:'Help Centre',href:'#'},{label:'Contact Us',href:'#contact'},{label:'Report an Issue',href:'#contact'}],
  Legal:    [{ label:'Privacy Policy',href:'/privacy'},{label:'Terms of Service',href:'/terms'}],
};

export default function Footer() {
  return (
    <footer className="bg-[#2F6B61] border-t border-white/10 text-gray-200">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-16 border-b border-white/20">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-5">
            <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl text-white hover:opacity-80 transition-opacity">
              🍇 Berry
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed max-w-[180px]">
              Fast, reliable delivery across Ethiopia.
            </p>
            <div className="flex gap-3">
              {['𝕏','f','◉','in'].map(icon => (
                <a key={icon} href="#"
                  className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-gray-300 hover:border-white hover:text-white transition-all duration-200 text-sm font-bold">
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-white font-semibold text-sm mb-4 font-display">{group}</h4>
              <ul className="space-y-3 list-none p-0 m-0">
                {links.map(l => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-gray-300 hover:text-white transition-colors duration-200">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-300">
          <p>© {new Date().getFullYear()} Berry Delivery. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>All systems operational</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
