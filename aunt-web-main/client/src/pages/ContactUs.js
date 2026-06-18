import Navbar from '../components/Navbar';

function ContactUs() {
  return (
    <>
      <Navbar />
      <div className="checkout-page" style={{ padding: '2rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h1>Contact Us</h1>
          <p>For support, email support@shabana-styles.com or call +91 7013831801</p>
        </div>
      </div>
    </>
  );
}

export default ContactUs;
