#!/bin/bash

# ─────────────────────────────────────────
# Warna
# ─────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─────────────────────────────────────────
# Helper
# ─────────────────────────────────────────
success() { echo -e "${GREEN}✅ $1${NC}"; }
error()   { echo -e "${RED}❌ $1${NC}"; exit 1; }
info()    { echo -e "${CYAN}➜  $1${NC}"; }
warn()    { echo -e "${YELLOW}⚠️  $1${NC}"; }

run() {
  info "$1"
  eval "$2"
  [ $? -ne 0 ] && error "$1 gagal!" || success "$1 berhasil"
}

current_branch() {
  git branch --show-current
}

# ─────────────────────────────────────────
# Menu
# ─────────────────────────────────────────
show_menu() {
  clear
  echo -e "${BOLD}${BLUE}"
  echo "  ██████╗  ██████╗ ██╗███╗   ██╗████████╗ █████╗ ██████╗  █████╗ "
  echo "  ██╔══██╗██╔═══██╗██║████╗  ██║╚══██╔══╝██╔══██╗██╔══██╗██╔══██╗"
  echo "  ██████╔╝██║   ██║██║██╔██╗ ██║   ██║   ███████║██████╔╝███████║"
  echo "  ██╔═══╝ ██║   ██║██║██║╚██╗██║   ██║   ██╔══██║██╔══██╗██╔══██║"
  echo "  ██║     ╚██████╔╝██║██║ ╚████║   ██║   ██║  ██║██║  ██║██║  ██║"
  echo "  ╚═╝      ╚═════╝ ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝"
  echo -e "${NC}"
  echo -e "${BOLD}  Automation Script — Branch: ${GREEN}$(current_branch)${NC}"
  echo -e "${BLUE}  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
  echo -e "${BOLD}  GIT${NC}"
  echo -e "  ${CYAN}1)${NC}  🚀 Add + Commit + Push"
  echo -e "  ${CYAN}2)${NC}  🌿 Buat Branch Baru"
  echo -e "  ${CYAN}3)${NC}  🔀 Switch Branch"
  echo -e "  ${CYAN}4)${NC}  🔁 Pull Latest"
  echo -e "  ${CYAN}5)${NC}  🔃 Merge ke Main"
  echo -e "  ${CYAN}6)${NC}  🗑️  Hapus Branch (Local + Remote)"
  echo -e "  ${CYAN}7)${NC}  📋 Lihat Status & Log"
  echo -e "  ${CYAN}8)${NC}  ↩️  Undo Commit Terakhir"
  echo ""
  echo -e "${BOLD}  BUILD & RUN${NC}"
  echo -e "  ${CYAN}9)${NC}  🔨 Build Golang Backend"
  echo -e "  ${CYAN}10)${NC} ▶️  Run Golang Dev Server"
  echo -e "  ${CYAN}11)${NC} 🧪 Test Golang"
  echo -e "  ${CYAN}12)${NC} 🔨 Build Flutter Web"
  echo -e "  ${CYAN}13)${NC} 🔨 Build Flutter Android (APK)"
  echo -e "  ${CYAN}14)${NC} 🔨 Build Flutter Android (AAB)"
  echo -e "  ${CYAN}15)${NC} ▶️  Run Flutter Web Dev"
  echo -e "  ${CYAN}16)${NC} ▶️  Run Flutter Mobile Dev"
  echo -e "  ${CYAN}17)${NC} 🧪 Test Flutter"
  echo ""
  echo -e "${BOLD}  DEPLOY${NC}"
  echo -e "  ${CYAN}18)${NC} 🚢 Deploy Backend → Fly.io"
  echo -e "  ${CYAN}19)${NC} 🚢 Deploy Flutter Web → Vercel"
  echo -e "  ${CYAN}20)${NC} 🚢 Deploy Flutter Web → Firebase"
  echo ""
  echo -e "${BOLD}  DOCKER${NC}"
  echo -e "  ${CYAN}21)${NC} 🐳 Docker Up (semua service)"
  echo -e "  ${CYAN}22)${NC} 🐳 Docker Up Detached"
  echo -e "  ${CYAN}23)${NC} 🐳 Docker Down"
  echo -e "  ${CYAN}24)${NC} 🐳 Docker Restart Backend"
  echo -e "  ${CYAN}25)${NC} 🐳 Docker Logs Backend"
  echo ""
  echo -e "${BOLD}  DATABASE${NC}"
  echo -e "  ${CYAN}26)${NC} 🗄️  DB Migrate Up"
  echo -e "  ${CYAN}27)${NC} 🗄️  DB Migrate Down (1 step)"
  echo -e "  ${CYAN}28)${NC} 🗄️  Generate sqlc"
  echo ""
  echo -e "  ${RED}0)${NC}  Keluar"
  echo ""
  echo -e "${BLUE}  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -ne "${BOLD}  Pilih menu: ${NC}"
}

# ─────────────────────────────────────────
# Aksi per menu
# ─────────────────────────────────────────
do_action() {
  echo ""
  case $1 in

    # ── GIT ──────────────────────────────
    1)
      echo -ne "${YELLOW}💬 Pesan commit: ${NC}"
      read commit_msg
      [ -z "$commit_msg" ] && error "Pesan commit tidak boleh kosong!"
      run "git add ." "git add ."
      run "git commit" "git commit -m \"$commit_msg\""
      run "git push" "git push origin $(current_branch)"
      ;;
    2)
      echo -ne "${YELLOW}🌿 Nama branch baru: ${NC}"
      read branch_name
      [ -z "$branch_name" ] && error "Nama branch tidak boleh kosong!"
      run "Buat branch $branch_name" "git checkout -b $branch_name"
      ;;
    3)
      echo -ne "${YELLOW}🔀 Pindah ke branch: ${NC}"
      read target_branch
      [ -z "$target_branch" ] && error "Nama branch tidak boleh kosong!"
      run "Switch ke $target_branch" "git checkout $target_branch"
      ;;
    4)
      run "Pull latest" "git pull origin $(current_branch)"
      ;;
    5)
      CURRENT=$(current_branch)
      warn "Akan merge branch '$CURRENT' ke main"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Checkout main" "git checkout main"
      run "Merge $CURRENT" "git merge $CURRENT"
      run "Push main" "git push origin main"
      ;;
    6)
      echo -ne "${YELLOW}🗑️  Nama branch yang akan dihapus: ${NC}"
      read del_branch
      [ -z "$del_branch" ] && error "Nama branch tidak boleh kosong!"
      warn "Akan hapus branch '$del_branch' (local + remote)"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Hapus local" "git branch -d $del_branch"
      run "Hapus remote" "git push origin --delete $del_branch"
      ;;
    7)
      echo -e "\n${BOLD}${BLUE}── Git Status ──────────────────${NC}"
      git status
      echo -e "\n${BOLD}${BLUE}── 10 Commit Terakhir ──────────${NC}"
      git log --oneline -10
      ;;
    8)
      warn "Ini akan undo commit terakhir (perubahan tetap ada)"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Undo commit" "git reset --soft HEAD~1"
      ;;

    # ── BUILD & RUN ───────────────────────
    9)
      run "Build Golang" "cd pointara-backend && go build -o bin/server ./cmd/server"
      ;;
    10)
      info "Menjalankan Golang dev server... (Ctrl+C untuk stop)"
      cd pointara-backend && go run ./cmd/server
      ;;
    11)
      run "Test Golang" "cd pointara-backend && go test ./... -v -cover"
      ;;
    12)
      run "Build Flutter Web" "cd pointara-flutter && flutter build web --release"
      ;;
    13)
      run "Build Flutter APK" "cd pointara-flutter && flutter build apk --release"
      ;;
    14)
      run "Build Flutter AAB" "cd pointara-flutter && flutter build appbundle --release"
      ;;
    15)
      info "Menjalankan Flutter Web dev... (Ctrl+C untuk stop)"
      cd pointara-flutter && flutter run -d chrome
      ;;
    16)
      info "Menjalankan Flutter Mobile dev... (Ctrl+C untuk stop)"
      cd pointara-flutter && flutter run
      ;;
    17)
      run "Test Flutter" "cd pointara-flutter && flutter test"
      ;;

    # ── DEPLOY ────────────────────────────
    18)
      warn "Deploy backend ke Fly.io?"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Deploy ke Fly.io" "cd pointara-backend && flyctl deploy --remote-only"
      ;;
    19)
      warn "Deploy Flutter Web ke Vercel?"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Build Flutter Web" "cd pointara-flutter && flutter build web --release"
      run "Deploy ke Vercel" "cd pointara-flutter/build/web && vercel --prod"
      ;;
    20)
      warn "Deploy Flutter Web ke Firebase?"
      echo -ne "${YELLOW}Lanjutkan? (y/n): ${NC}"
      read confirm
      [ "$confirm" != "y" ] && warn "Dibatalkan." && return
      run "Build Flutter Web" "cd pointara-flutter && flutter build web --release"
      run "Deploy ke Firebase" "firebase deploy --only hosting"
      ;;

    # ── DOCKER ────────────────────────────
    21)
      info "Docker Up semua service... (Ctrl+C untuk stop)"
      docker compose up --build
      ;;
    22)
      run "Docker Up Detached" "docker compose up -d --build"
      ;;
    23)
      run "Docker Down" "docker compose down"
      ;;
    24)
      run "Restart Backend" "docker compose restart api"
      ;;
    25)
      info "Menampilkan logs backend... (Ctrl+C untuk stop)"
      docker compose logs -f api
      ;;

    # ── DATABASE ──────────────────────────
    26)
      run "DB Migrate Up" "cd pointara-backend && migrate -path migrations -database \"\$DATABASE_URL\" up"
      ;;
    27)
      run "DB Migrate Down" "cd pointara-backend && migrate -path migrations -database \"\$DATABASE_URL\" down 1"
      ;;
    28)
      run "Generate sqlc" "cd pointara-backend && sqlc generate"
      ;;

    0)
      echo -e "\n${GREEN}👋 Sampai jumpa!${NC}\n"
      exit 0
      ;;
    *)
      warn "Pilihan tidak valid!"
      ;;
  esac

  echo ""
  echo -ne "${YELLOW}Tekan Enter untuk kembali ke menu...${NC}"
  read
}

# ─────────────────────────────────────────
# Main Loop
# ─────────────────────────────────────────
while true; do
  show_menu
  read choice
  do_action $choice
done