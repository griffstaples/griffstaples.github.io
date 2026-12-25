import Head from "next/head";
import Playground from "components/playground/Playground";

// The landing page: an interactive build-and-deploy robotics sim, with a
// "give it to me straight" exit to the conventional site at /home.
export default function Landing() {
  return (
    <>
      <Head>
        <title>Griffin Staples · Generalist Roboticist</title>
        <meta
          name="description"
          content="Griffin Staples builds robots end to end: CAD, power, firmware, autonomy and edge ML, deployed in the field. Wire up a survey boat and send it to explore his projects, or skip straight to the site."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/website_favicon.svg" />
      </Head>
      <main>
        <Playground />
      </main>
    </>
  );
}
