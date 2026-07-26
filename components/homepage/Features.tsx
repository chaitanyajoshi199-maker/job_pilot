import Image from "next/image";

export function Features() {
  return (
    <div className="w-full flex flex-col">
      {/* Feature 1 Section */}
      <section className="w-full bg-[#F9FAFB] py-12 sm:py-20 md:py-24">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8">
          {/* Feature 1: Left Text, Right Image */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-16 items-center">
            <div className="flex flex-col gap-6 sm:gap-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-darkest">
                Manage Your Job<br className="hidden sm:inline" /> Search With Ease
              </h2>
              
              <div className="flex flex-col">
                <div className="flex flex-col gap-2 relative pl-5 pb-6 sm:pb-8 border-b border-border">
                  {/* Vertical accent line */}
                  <div className="absolute left-0 top-1 bottom-7 sm:bottom-9 w-0.5 bg-accent rounded-full" />
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">Find jobs that actually fit</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    Search by title and location or paste a job link. Get matched roles you can quickly scan.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 py-6 sm:py-8 border-b border-border">
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">Know the Company Before You Apply</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 pt-6 sm:pt-8">
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">Keep track of every application</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    Keep a clear view of every job you&apos;ve found, tailored. Your activity and progress all stay in one simple place.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-secondary rounded-2xl p-4 sm:p-8 flex items-center justify-center border border-border">
              <Image 
                src="/images/jobs-lists.png" 
                alt="Jobs List Feature" 
                width={800} 
                height={600} 
                className="w-full h-auto object-contain shadow-sm rounded-xl border border-border bg-surface"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Textured Section Break Divider */}
      <div 
        className="w-full h-8 sm:h-12"
        style={{
          background: "repeating-linear-gradient(-45deg, #F3F4F6, #F3F4F6 2px, transparent 2px, transparent 10px)"
        }}
      />

      {/* Feature 2 Section */}
      <section className="w-full bg-[#F9FAFB] py-12 sm:py-20 md:py-24 border-t border-border/50">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8">
          {/* Feature 2: Left Image, Right Text */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-16 items-center">
            <div className="order-2 lg:order-1 bg-surface-secondary rounded-2xl p-4 sm:p-8 flex items-center justify-center border border-border">
              <Image 
                src="/images/agnet-log.png" 
                alt="Agent Log Feature" 
                width={800} 
                height={600} 
                className="w-full h-auto object-contain shadow-sm rounded-xl border border-border bg-surface"
              />
            </div>

            <div className="order-1 lg:order-2 flex flex-col gap-6 sm:gap-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-darkest">
                Apply With More<br className="hidden sm:inline" /> Confidence, Every Time
              </h2>
              
              <div className="flex flex-col">
                <div className="flex flex-col gap-2 relative pl-5 pb-6 sm:pb-8 border-b border-border">
                  {/* Vertical accent line */}
                  <div className="absolute left-0 top-1 bottom-7 sm:bottom-9 w-0.5 bg-accent rounded-full" />
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">Understand your match score</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what&apos;s missing.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 py-6 sm:py-8 border-b border-border">
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">AI-Powered Job Matching</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 pt-6 sm:pt-8">
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary">Focus on the right roles</h3>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                    Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

