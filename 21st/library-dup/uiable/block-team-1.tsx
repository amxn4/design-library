// shadcn
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/block-team-1-utils/avatar";

const users = [
  {
    name: "Sarah Connor",
    avatar:
      "https://cdn.21st.dev/assets/localized/8ed4a86553323bb8ec479d3040d399a973a0656ca40c8e40ba703f88669a6c7b.png",
    mail: "sarah.connor@example.com",
    colorClass: "bg-pink-500",
    description:
      "Lead UX Designer specializing in creating intuitive, user-centric interfaces and modern design systems.",
  },
  {
    name: "Michael Chen",
    avatar:
      "https://cdn.21st.dev/assets/localized/9ab0cb49c3367d649fcbbdae3d097d8cdebf48373f5b114f520378f888bf5857.png",
    mail: "michael.chen@example.com",
    colorClass: "bg-rose-900",
    description:
      "Senior Full-Stack Engineer focused on building scalable backend architectures and robust APIs.",
  },
  {
    name: "David Ross",
    avatar:
      "https://cdn.21st.dev/assets/localized/fc648dd2f47867e5fc6d796731c97c40746beee333ba5ceca512cd69f08fc5eb.png",
    mail: "david.ross@example.com",
    colorClass: "bg-red-600",
    description:
      "Data Scientist with expertise in predictive modeling, machine learning, and business intelligence analytics.",
  },
  {
    name: "Emily Watson",
    avatar:
      "https://cdn.21st.dev/assets/localized/a1452fcbbe859de0a4080cbcfd882e19694b6b9466d5dcd69a406cbb32be17d2.png",
    mail: "emily.watson@example.com",
    colorClass: "bg-slate-400",
    description:
      "Product Manager passionate about driving product strategy, cross-functional collaboration, and user growth.",
  },
  {
    name: "Marcus Aurelius",
    avatar:
      "https://cdn.21st.dev/assets/localized/f7ab4a1340108703b60d672c72c61a882f530a2f874208c569f2de27d39d4d92.png",
    mail: "marcus.aurelius@example.com",
    colorClass: "bg-amber-800",
    description:
      "Security Specialist dedicated to implementing advanced encryption, compliance standards, and risk mitigation.",
  },
  {
    name: "Aria Montgomery",
    avatar:
      "https://cdn.21st.dev/assets/localized/54acbd3a9d47b706b5e934deabe3a9dd2e58cd525dd3a4e524cd4cfbf9c85b58.png",
    mail: "aria.montgomery@example.com",
    colorClass: "bg-amber-500",
    description:
      "DevOps Engineer expert in automating deployment pipelines, cloud infrastructure orchestration, and CI/CD.",
  },
  {
    name: "Sophia Martinez",
    avatar:
      "https://cdn.21st.dev/assets/localized/2e25271e9157a421465c5edde0050852cfc441c2d2681e68c8e2963efc2ee3b7.png",
    mail: "sophia.martinez@example.com",
    colorClass: "bg-sky-400",
    description:
      "QA Automation Engineer focused on comprehensive test coverage, performance testing, and bug prevention.",
  },
  {
    name: "James Wilson",
    avatar:
      "https://cdn.21st.dev/assets/localized/b6f847ba665b205cf785cf37c7807aeaa9d559ac4ba35a6f3eee2a2203f5287b.png",
    mail: "james.wilson@example.com",
    colorClass: "bg-blue-600",
    description:
      "Solutions Architect with a track record of integrating complex enterprise systems and software solutions.",
  },
];
//  ------------------------------ | TEAM 1 | ------------------------------  //

export default function Team1() {
  return (
    <section className="bg-slate-100 py-24 sm:py-32 dark:bg-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5 sm:gap-12">
          <div className="flex flex-col items-center gap-4 text-center sm:gap-6">
            <h2 className="text-lg font-medium text-slate-800 sm:text-3xl dark:text-slate-50">
              Our Professional Team
            </h2>
            <p className="max-w-150 text-slate-600 dark:text-slate-100">
              Meet the talented individuals behind our platform. Our team
              combines expert skills with a passion for innovation to deliver
              exceptional results and accelerate your success.
            </p>
          </div>
          <div className="grid grid-cols-12 gap-4">
            {users.map((user, idx) => (
              <div
                key={idx}
                className="col-span-12 md:col-span-6 lg:col-span-3"
              >
                <div className="relative h-full overflow-hidden rounded-sm bg-card p-5 shadow-[0_0_40px_-8px_#4680ff38] sm:p-8 dark:shadow-none">
                  <div
                    className={
                      "absolute inset-x-0 top-0 z-10 h-0.75 " + user.colorClass
                    }
                  ></div>
                  <div className="relative z-40 flex flex-col gap-4">
                    <Avatar className="size-20!">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>
                        {user.name.split(" ")[0].charAt(0) +
                          user.name.split(" ")[1].charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-lg font-medium text-slate-800 sm:text-xl dark:text-slate-50">
                        {user.name}
                      </h2>
                      <a href={`mailto:${user.mail}`} className="group">
                        <p className="text-base font-medium text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300">
                          {user.mail}
                        </p>
                      </a>
                    </div>
                    <p className="text-slate-600 dark:text-slate-100">
                      {user.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
