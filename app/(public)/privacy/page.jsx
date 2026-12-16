export const metadata = {
  title: 'Privacy Policy',
  description:
    'How Brainvare collects, uses and protects your information when you visit brainvare.com, contact us, apply for a job or use our website chat.',
  alternates: { canonical: 'https://www.brainvare.com/privacy' },
}

import CookieSettingsLink from './CookieSettingsLink'

const LAST_UPDATED = '17 December 2026'

const Section = ({ id, title, children }) => (
  <section id={id} className="scroll-mt-28">
    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-4">{title}</h2>
    <div className="space-y-4 text-gray-300 leading-relaxed">{children}</div>
  </section>
)

const List = ({ items }) => (
  <ul className="list-disc pl-6 space-y-2 marker:text-brand-red">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
)

export default function PrivacyPage() {
  return (
    <main className="bg-brand-dark min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <p className="text-sm uppercase tracking-widest text-brand-red font-semibold mb-4">Legal</p>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white mb-4">Privacy Policy</h1>
        <p className="text-gray-400 mb-12">Last updated: {LAST_UPDATED}</p>

        <div className="space-y-12">
          <Section id="who-we-are" title="Who we are">
            <p>
              Brainvare (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is a creative studio based in Kochi, Kerala, India. This policy
              explains what information we collect when you use{' '}
              <a href="https://www.brainvare.com" className="text-brand-red hover:underline">www.brainvare.com</a>, why we
              collect it, who we share it with, and the choices you have.
            </p>
            <p>
              Questions about this policy or your data? Email{' '}
              <a href="mailto:care@brainvare.com" className="text-brand-red hover:underline">care@brainvare.com</a>.
            </p>
          </Section>

          <Section id="what-we-collect" title="What we collect">
            <p><strong className="text-white">Information you give us</strong></p>
            <List
              items={[
                'Contact form: your name, email address, subject and message.',
                'Job applications: your name, email, phone number, current role, experience, availability, expected salary, links you share (portfolio, résumé, LinkedIn), your cover letter and how you heard about us.',
                'Website chat: the messages you send and any details you choose to share in the conversation.',
              ]}
            />
            <p><strong className="text-white">Information collected automatically</strong></p>
            <List
              items={[
                'Pages you visit, how you move through the site, the links and buttons you click, and how far you scroll.',
                'Technical details such as your IP address, browser and device type, screen size, language and approximate location (city or region, based on your IP address).',
                'Identifiers stored in cookies, such as Google Analytics cookies (for example _ga) and Meta cookies (for example _fbp and _fbc).',
              ]}
            />
          </Section>

          <Section id="how-we-use" title="How we use your information">
            <List
              items={[
                'To reply to your enquiry and provide the services you ask about.',
                'To review job applications and contact candidates.',
                'To answer questions through the website chat.',
                'To understand how people use our website so we can improve it.',
                'To measure how well our advertising works and to show relevant ads on platforms such as Facebook and Instagram.',
                'To keep the website secure and prevent misuse.',
              ]}
            />
          </Section>

          <Section id="analytics-advertising" title="Analytics and advertising tools">
            <p>
              <strong className="text-white">Google Analytics and Google Tag Manager.</strong> We use Google Analytics to
              understand how visitors use our site (for example, which pages are viewed and how people arrive). Google
              Tag Manager loads these tools. Google processes this data under its own privacy policy. You can opt out
              of Google Analytics with Google&rsquo;s{' '}
              <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noreferrer" className="text-brand-red hover:underline">
                browser add-on
              </a>.
            </p>
            <p>
              <strong className="text-white">Meta Pixel and Conversions API.</strong> We use the Meta Pixel in your
              browser, and Meta&rsquo;s Conversions API from our server, to measure visits and enquiries from our ads on
              Facebook and Instagram. When you send our contact form, we share your email address and name with Meta in{' '}
              <em>hashed</em> form (converted into a code that cannot be read back), together with your IP address and
              browser details, so Meta can match the enquiry to an ad you may have seen. Meta does not receive your
              message. You can manage how Meta uses your data in your{' '}
              <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noreferrer" className="text-brand-red hover:underline">
                Facebook ad preferences
              </a>.
            </p>
          </Section>

          <Section id="sharing" title="Who we share it with">
            <p>We do not sell your personal information. We share it only with service providers that help us run the website and our business:</p>
            <List
              items={[
                'Cloudflare: hosts our website and stores contact enquiries and job applications.',
                'Google: website analytics (Google Analytics, Google Tag Manager).',
                'Meta Platforms: ad measurement (Meta Pixel and Conversions API).',
                'Varthaanam: provides our website chat and stores chat conversations.',
              ]}
            />
            <p>
              Some of these providers may process data outside India. We may also share information if required by law
              or to protect our rights and the safety of others.
            </p>
          </Section>

          <Section id="cookies" title="Cookies">
            <p>
              Cookies are small files stored in your browser. When you first visit, we ask which cookies you allow.
              Until you choose, only essential cookies are used.
            </p>
            <List
              items={[
                'Essential: needed for the website and chat to work. Always on.',
                'Analytics (Google Analytics): how visitors use the site, so we can improve it.',
                'Marketing (Meta Pixel and Conversions API): measuring and improving our ads on Facebook and Instagram. Only with this choice do we share your hashed email and name with Meta when you send the contact form.',
              ]}
            />
            <p>
              You can change your choice at any time with <CookieSettingsLink /> (also in the footer of every
              page). You can also block or delete cookies in your browser settings.
            </p>
          </Section>

          <Section id="retention" title="How long we keep it">
            <p>
              We keep contact enquiries and job applications for as long as needed to respond to you and for our
              reasonable business records, and delete them when they are no longer needed. You can ask us to delete
              your information at any time (see below). Analytics and advertising providers keep data according to their
              own retention settings.
            </p>
          </Section>

          <Section id="your-rights" title="Your rights">
            <p>
              Under India&rsquo;s Digital Personal Data Protection Act, 2023 and other applicable laws, you can ask us to:
            </p>
            <List
              items={[
                'Tell you what personal information we hold about you.',
                'Correct or update inaccurate information.',
                'Delete your information.',
                'Withdraw consent you have given, for example to stop using your data for ad measurement.',
              ]}
            />
            <p>
              To make a request or raise a concern, email{' '}
              <a href="mailto:care@brainvare.com" className="text-brand-red hover:underline">care@brainvare.com</a>. We
              will respond as soon as we reasonably can.
            </p>
          </Section>

          <Section id="security" title="Security">
            <p>
              We use reasonable technical and organisational measures to protect your information, including encrypted
              connections (HTTPS) and restricting access to enquiries and applications to authorised staff. No method of
              transmission or storage is completely secure, so we cannot guarantee absolute security.
            </p>
          </Section>

          <Section id="children" title="Children">
            <p>Our website is not directed at children under 18, and we do not knowingly collect their personal information.</p>
          </Section>

          <Section id="changes" title="Changes to this policy">
            <p>
              We may update this policy from time to time. The &ldquo;Last updated&rdquo; date at the top shows when it
              was last changed.
            </p>
          </Section>

          <Section id="contact" title="Contact">
            <p>
              Brainvare, Kochi, Kerala, India
              <br />
              Email:{' '}
              <a href="mailto:care@brainvare.com" className="text-brand-red hover:underline">care@brainvare.com</a>
              <br />
              Phone: <a href="tel:+918075098869" className="text-brand-red hover:underline">+91 80750 98869</a>
            </p>
          </Section>
        </div>
      </div>
    </main>
  )
}
