import { PrismaClient, PricingModel } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { hash } from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@lazydev.id";
const ADMIN_NAME = process.env.ADMIN_NAME || "Admin LazyDev";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

async function main() {
    console.log("🌱 Seeding database...");

    if (process.env.SEED_ON_START === "0") {
        console.log("SEED_ON_START=0, skipping seed.");
        return;
    }

    // ============================================
    // 1. Create Admin User
    // ============================================
    const hashedPassword = await hash(ADMIN_PASSWORD, 12);
    const admin = await prisma.user.upsert({
        where: { email: ADMIN_EMAIL },
        update: { name: ADMIN_NAME, password: hashedPassword, role: "ADMIN" },
        create: {
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: "ADMIN",
        },
    });
    console.log(`✅ Admin user created: ${admin.email}`);

    // ============================================
    // 2. Create Categories
    // ============================================
    const categoriesData = [
        {
            name: "CI/CD",
            slug: "ci-cd",
            description:
                "Continuous Integration & Continuous Delivery/Deployment — otomatisasi build, test, dan deploy.",
        },
        {
            name: "Infrastructure as Code",
            slug: "iac",
            description:
                "Otomatisasi provisioning dan manajemen infrastruktur melalui kode deklaratif.",
        },
        {
            name: "Testing & QA",
            slug: "testing",
            description:
                "Framework dan tools untuk testing otomatis: unit test, integration test, dan E2E test.",
        },
        {
            name: "Containerization",
            slug: "containerization",
            description: "Container runtime, image building, dan orkestrasi container.",
        },
        {
            name: "Monitoring & Observability",
            slug: "monitoring",
            description: "Monitoring, logging, tracing, dan alerting untuk aplikasi dan infrastruktur.",
        },
        {
            name: "Scripting & Task Runner",
            slug: "scripting",
            description: "Otomatisasi tugas repetitif dan scripting untuk workflow developer.",
        },
    ];

    const categories: Record<string, string> = {};
    for (const cat of categoriesData) {
        const created = await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
        categories[cat.slug] = created.id;
    }
    console.log(`✅ ${categoriesData.length} categories created`);

    // ============================================
    // 3. Create Tools
    // ============================================
    const toolsData = [
        {
            name: "GitHub Actions",
            slug: "github-actions",
            shortDescription: "CI/CD terintegrasi langsung di GitHub untuk automasi workflow.",
            fullDescription:
                "GitHub Actions adalah platform CI/CD yang terintegrasi langsung di GitHub. Dengan GitHub Actions, Anda bisa mengotomatisasi build, test, dan deploy langsung dari repository GitHub. Platform ini mendukung berbagai bahasa pemrograman dan menyediakan marketplace dengan ribuan actions siap pakai dari komunitas. GitHub Actions menggunakan file YAML untuk mendefinisikan workflow dan mendukung matrix builds, caching, dan artifacts.",
            websiteUrl: "https://github.com/features/actions",
            githubUrl: "https://github.com/features/actions",
            pricingModel: PricingModel.FREEMIUM,
            tags: ["ci-cd", "github", "automation", "yaml"],
            prosAndCons: {
                pros: [
                    "Terintegrasi langsung dengan GitHub",
                    "Marketplace actions yang sangat besar",
                    "Gratis untuk public repository",
                    "Mendukung matrix builds dan caching",
                ],
                cons: [
                    "Vendor lock-in ke GitHub",
                    "Debugging workflow bisa sulit",
                    "Limit menit gratis terbatas untuk private repo",
                ],
            },
            categorySlug: "ci-cd",
        },
        {
            name: "GitLab CI",
            slug: "gitlab-ci",
            shortDescription: "Pipeline CI/CD bawaan GitLab dengan Auto DevOps.",
            fullDescription:
                "GitLab CI/CD adalah bagian integral dari platform GitLab yang menyediakan pipeline CI/CD lengkap. Dengan file .gitlab-ci.yml, Anda bisa mendefinisikan stages, jobs, dan deployment. GitLab CI mendukung Auto DevOps untuk setup otomatis, built-in container registry, dan environment management. Platform ini juga menyediakan fitur review apps dan canary deployments.",
            websiteUrl: "https://docs.gitlab.com/ee/ci/",
            githubUrl: "https://gitlab.com/gitlab-org/gitlab",
            pricingModel: PricingModel.FREEMIUM,
            tags: ["ci-cd", "gitlab", "devops", "pipeline"],
            prosAndCons: {
                pros: [
                    "All-in-one platform (source code, CI/CD, registry)",
                    "Auto DevOps untuk setup cepat",
                    "Self-hosted option tersedia",
                    "Built-in container registry",
                ],
                cons: [
                    "UI bisa terasa kompleks",
                    "Resource-intensive untuk self-hosted",
                    "Kurva pembelajaran lebih tinggi",
                ],
            },
            categorySlug: "ci-cd",
        },
        {
            name: "Terraform",
            slug: "terraform",
            shortDescription: "Tool IaC deklaratif dari HashiCorp untuk multi-cloud.",
            fullDescription:
                "Terraform adalah tool Infrastructure as Code (IaC) open-source dari HashiCorp yang memungkinkan Anda mendefinisikan infrastruktur cloud menggunakan bahasa deklaratif HCL (HashiCorp Configuration Language). Terraform mendukung berbagai cloud provider (AWS, GCP, Azure, dll) dan menyediakan state management untuk tracking perubahan infrastruktur. Dengan Terraform, Anda bisa melakukan plan, apply, dan destroy infrastruktur secara konsisten dan reproducible.",
            websiteUrl: "https://www.terraform.io/",
            githubUrl: "https://github.com/hashicorp/terraform",
            pricingModel: PricingModel.OPEN_SOURCE,
            tags: ["iac", "cloud", "hashicorp", "multi-cloud", "hcl"],
            prosAndCons: {
                pros: [
                    "Multi-cloud support (AWS, GCP, Azure, dll)",
                    "State management yang robust",
                    "Ekosistem module yang besar",
                    "Plan sebelum apply untuk preview perubahan",
                ],
                cons: [
                    "State file perlu dikelola dengan hati-hati",
                    "HCL memiliki kurva pembelajaran",
                    "Drift detection terbatas",
                ],
            },
            categorySlug: "iac",
        },
        {
            name: "Ansible",
            slug: "ansible",
            shortDescription: "Otomatisasi IT agentless berbasis YAML dari Red Hat.",
            fullDescription:
                "Ansible adalah tool otomatisasi IT agentless dari Red Hat yang menggunakan YAML (Playbooks) untuk mendefinisikan konfigurasi dan deployment. Ansible tidak memerlukan agent di target machine — cukup SSH access. Tool ini sangat cocok untuk configuration management, application deployment, dan orchestration. Ansible Galaxy menyediakan ribuan roles siap pakai dari komunitas.",
            websiteUrl: "https://www.ansible.com/",
            githubUrl: "https://github.com/ansible/ansible",
            pricingModel: PricingModel.OPEN_SOURCE,
            tags: ["iac", "configuration-management", "automation", "yaml", "agentless"],
            prosAndCons: {
                pros: [
                    "Agentless — tidak perlu install agent",
                    "Syntax YAML yang mudah dipelajari",
                    "Ansible Galaxy dengan ribuan roles",
                    "Ideal untuk configuration management",
                ],
                cons: [
                    "Performa lebih lambat untuk skala besar",
                    "Kurang ideal untuk provisioning cloud",
                    "Debugging playbook bisa challenging",
                ],
            },
            categorySlug: "iac",
        },
        {
            name: "Playwright",
            slug: "playwright",
            shortDescription: "E2E testing modern untuk web apps dari Microsoft.",
            fullDescription:
                "Playwright adalah framework E2E testing modern dari Microsoft yang mendukung Chromium, Firefox, dan WebKit. Playwright menyediakan auto-wait, web-first assertions, dan tracing untuk debugging yang mudah. Framework ini mendukung multiple languages (TypeScript, JavaScript, Python, .NET, Java) dan memiliki fitur codegen untuk generate test secara otomatis dari interaksi browser.",
            websiteUrl: "https://playwright.dev/",
            githubUrl: "https://github.com/microsoft/playwright",
            pricingModel: PricingModel.OPEN_SOURCE,
            tags: ["testing", "e2e", "browser", "microsoft", "automation"],
            prosAndCons: {
                pros: [
                    "Multi-browser support (Chromium, Firefox, WebKit)",
                    "Auto-wait yang intelligent",
                    "Trace viewer untuk debugging visual",
                    "Codegen untuk generate test otomatis",
                ],
                cons: [
                    "Relatif baru, komunitas lebih kecil dari Cypress",
                    "Setup awal sedikit lebih kompleks",
                    "Dokumentasi masih berkembang",
                ],
            },
            categorySlug: "testing",
        },
        {
            name: "Cypress",
            slug: "cypress",
            shortDescription: "E2E testing dengan developer experience terbaik.",
            fullDescription:
                "Cypress adalah framework E2E testing yang terkenal dengan developer experience-nya yang luar biasa. Cypress berjalan langsung di browser, memberikan real-time reloading, time-travel debugging, dan automatic waiting. Framework ini sangat cocok untuk testing aplikasi web modern dan menyediakan Dashboard Service untuk CI/CD integration, parallelization, dan analytics.",
            websiteUrl: "https://www.cypress.io/",
            githubUrl: "https://github.com/cypress-io/cypress",
            pricingModel: PricingModel.FREEMIUM,
            tags: ["testing", "e2e", "browser", "javascript", "dx"],
            prosAndCons: {
                pros: [
                    "Developer experience yang sangat baik",
                    "Time-travel debugging",
                    "Real-time reloading saat develop test",
                    "Komunitas besar dan dokumentasi lengkap",
                ],
                cons: [
                    "Hanya mendukung Chromium-based browsers (terbatas)",
                    "Tidak bisa test multi-tab/multi-window",
                    "Dashboard berbayar untuk fitur advanced",
                ],
            },
            categorySlug: "testing",
        },
        {
            name: "Docker",
            slug: "docker",
            shortDescription: "Platform containerisasi paling populer di dunia.",
            fullDescription:
                "Docker adalah platform containerisasi yang memungkinkan developer mengemas aplikasi beserta dependensinya ke dalam container yang portable dan konsisten. Docker menggunakan Dockerfile untuk mendefinisikan image, Docker Compose untuk orkestrasi multi-container, dan Docker Hub sebagai registry publik. Docker telah menjadi standar de facto untuk containerisasi dan menjadi fondasi dari arsitektur microservices modern.",
            websiteUrl: "https://www.docker.com/",
            githubUrl: "https://github.com/docker",
            pricingModel: PricingModel.FREEMIUM,
            tags: ["container", "devops", "microservices", "docker-compose"],
            prosAndCons: {
                pros: [
                    "Standar industri untuk containerisasi",
                    "Docker Hub dengan jutaan images",
                    "Docker Compose untuk multi-container setup",
                    "Ekosistem tools yang sangat besar",
                ],
                cons: [
                    "Docker Desktop berbayar untuk enterprise",
                    "Overhead resource dibanding bare metal",
                    "Keamanan container perlu perhatian khusus",
                ],
            },
            categorySlug: "containerization",
        },
        {
            name: "Kubernetes",
            slug: "kubernetes",
            shortDescription: "Orkestrasi container skala produksi dari Google.",
            fullDescription:
                "Kubernetes (K8s) adalah platform orkestrasi container open-source yang awalnya dikembangkan oleh Google. Kubernetes mengotomatisasi deployment, scaling, dan management aplikasi yang dikontainerisasi. Fitur utamanya meliputi service discovery, load balancing, self-healing, secret management, dan rolling updates. Kubernetes telah menjadi standar untuk menjalankan workload container di production.",
            websiteUrl: "https://kubernetes.io/",
            githubUrl: "https://github.com/kubernetes/kubernetes",
            pricingModel: PricingModel.OPEN_SOURCE,
            tags: ["container", "orchestration", "cloud-native", "k8s", "google"],
            prosAndCons: {
                pros: [
                    "Standar industri untuk orkestrasi container",
                    "Auto-scaling dan self-healing",
                    "Multi-cloud dan on-premise support",
                    "Ekosistem CNCF yang sangat besar",
                ],
                cons: [
                    "Kurva pembelajaran yang sangat tinggi",
                    "Overhead operasional yang signifikan",
                    "Overkill untuk aplikasi sederhana",
                ],
            },
            categorySlug: "containerization",
        },
    ];

    const toolIds: Record<string, string> = {};
    for (const tool of toolsData) {
        const { categorySlug, ...data } = tool;
        const created = await prisma.tool.upsert({
            where: { slug: data.slug },
            update: {},
            create: {
                ...data,
                categories: {
                    connect: [{ id: categories[categorySlug] }],
                },
            },
        });
        toolIds[data.slug] = created.id;
    }
    console.log(`✅ ${toolsData.length} tools created`);

    // ============================================
    // 4. Create Comparisons
    // ============================================
    const comparisonsData = [
        {
            slug: "github-actions-vs-gitlab-ci",
            toolASlug: "github-actions",
            toolBSlug: "gitlab-ci",
            summaryText:
                "GitHub Actions dan GitLab CI adalah dua platform CI/CD terpopuler. GitHub Actions unggul dalam integrasi ekosistem GitHub dan marketplace yang besar, sementara GitLab CI menawarkan solusi all-in-one dengan built-in container registry dan Auto DevOps. Pilihan terbaik tergantung pada platform version control yang Anda gunakan.",
            featureComparison: [
                { feature: "Gratis untuk Public Repo", toolA: "✅", toolB: "✅" },
                { feature: "Self-Hosted Option", toolA: "✅ (Runners)", toolB: "✅ (Full)" },
                { feature: "Built-in Container Registry", toolA: "✅ (GHCR)", toolB: "✅" },
                { feature: "Marketplace/Templates", toolA: "✅ (Sangat Besar)", toolB: "✅ (Moderate)" },
                { feature: "Auto DevOps", toolA: "❌", toolB: "✅" },
                { feature: "Matrix Builds", toolA: "✅", toolB: "✅" },
            ],
            verdict:
                "Gunakan GitHub Actions jika tim Anda sudah menggunakan GitHub. Pilih GitLab CI jika menginginkan solusi all-in-one atau memerlukan self-hosted instance.",
        },
        {
            slug: "terraform-vs-ansible",
            toolASlug: "terraform",
            toolBSlug: "ansible",
            summaryText:
                "Terraform dan Ansible sering dibandingkan, namun sebenarnya memiliki fokus yang berbeda. Terraform lebih cocok untuk provisioning infrastruktur cloud (IaC), sedangkan Ansible lebih ideal untuk configuration management dan application deployment. Banyak tim menggunakan keduanya secara bersamaan.",
            featureComparison: [
                { feature: "Provisioning Cloud", toolA: "✅ (Excellent)", toolB: "⚠️ (Moderate)" },
                { feature: "Configuration Management", toolA: "⚠️ (Limited)", toolB: "✅ (Excellent)" },
                { feature: "Agentless", toolA: "✅ (API-based)", toolB: "✅ (SSH-based)" },
                { feature: "State Management", toolA: "✅", toolB: "❌ (Stateless)" },
                { feature: "Multi-Cloud", toolA: "✅", toolB: "✅" },
                { feature: "Bahasa Konfigurasi", toolA: "HCL", toolB: "YAML" },
            ],
            verdict:
                "Gunakan Terraform untuk provisioning infrastruktur cloud. Gunakan Ansible untuk configuration management. Untuk hasil terbaik, gunakan keduanya: Terraform untuk membuat infra, Ansible untuk mengkonfigurasinya.",
        },
        {
            slug: "playwright-vs-cypress",
            toolASlug: "playwright",
            toolBSlug: "cypress",
            summaryText:
                "Playwright dan Cypress adalah dua framework E2E testing terpopuler. Playwright unggul dalam multi-browser support dan fitur modern, sementara Cypress dikenal dengan developer experience yang sangat baik. Keduanya cocok untuk testing aplikasi web modern.",
            featureComparison: [
                { feature: "Multi-Browser", toolA: "✅ (Chromium, Firefox, WebKit)", toolB: "⚠️ (Chromium-focused)" },
                { feature: "Multi-Language", toolA: "✅ (JS, Python, .NET, Java)", toolB: "❌ (JS only)" },
                { feature: "Auto-Wait", toolA: "✅", toolB: "✅" },
                { feature: "Time-Travel Debug", toolA: "✅ (Trace Viewer)", toolB: "✅ (Built-in)" },
                { feature: "Codegen", toolA: "✅", toolB: "⚠️ (Cypress Studio)" },
                { feature: "Network Interception", toolA: "✅", toolB: "✅" },
            ],
            verdict:
                "Pilih Playwright jika butuh multi-browser testing atau menggunakan non-JavaScript stack. Pilih Cypress jika mengutamakan developer experience dan tim yang sudah familiar.",
        },
        {
            slug: "docker-vs-kubernetes",
            toolASlug: "docker",
            toolBSlug: "kubernetes",
            summaryText:
                "Docker dan Kubernetes bukan kompetitor langsung — mereka saling melengkapi. Docker adalah runtime container untuk membangun dan menjalankan container, sedangkan Kubernetes adalah platform orkestrasi untuk mengelola container di skala produksi. Docker Compose cocok untuk development lokal, Kubernetes untuk production.",
            featureComparison: [
                { feature: "Container Runtime", toolA: "✅", toolB: "⚠️ (Menggunakan containerd)" },
                { feature: "Orkestrasi", toolA: "⚠️ (Docker Compose)", toolB: "✅ (Production-grade)" },
                { feature: "Auto-Scaling", toolA: "❌", toolB: "✅" },
                { feature: "Self-Healing", toolA: "❌", toolB: "✅" },
                { feature: "Kompleksitas", toolA: "Rendah", toolB: "Tinggi" },
                { feature: "Use Case Utama", toolA: "Development & Single Host", toolB: "Production & Multi-Node" },
            ],
            verdict:
                "Gunakan Docker untuk development lokal dan aplikasi sederhana. Gunakan Kubernetes ketika membutuhkan orkestrasi skala produksi, auto-scaling, dan high availability. Untuk kebanyakan kasus, Anda akan menggunakan keduanya.",
        },
    ];

    for (const comp of comparisonsData) {
        const { toolASlug, toolBSlug, ...data } = comp;
        await prisma.comparison.upsert({
            where: { slug: data.slug },
            update: {},
            create: {
                ...data,
                toolAId: toolIds[toolASlug],
                toolBId: toolIds[toolBSlug],
            },
        });
    }
    console.log(`✅ ${comparisonsData.length} comparisons created`);

    console.log("🎉 Seeding complete!");
}

main()
    .catch((e) => {
        console.error("❌ Seed error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
