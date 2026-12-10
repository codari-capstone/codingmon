web/package-lock.json:3458 — minor — katex 정리와 무관하게 `@rolldown/binding-linux-{arm64,ppc64,s390x,x64}-{gnu,musl}` 6개 optional 항목의 `libc` 필드가 모두 사라졌다(base에는 6곳 존재, head에는 0곳). CI는 Node 24(npm 11)로 `npm ci`를 돌리는데 npm 11은 libc를 기록하므로, 이 lockfile은 libc를 모르는 구버전 npm으로 재생성된 것이다 — 실패 시나리오: ubuntu x64 CI에서 npm이 glibc/musl을 구분하지 못해 rolldown x64 gnu·musl 바이너리를 둘 다 내려받고, 다음에 누군가 Node 24에서 `npm install`을 하면 libc가 다시 추가되어 PR마다 lockfile이 왕복 변경된다.

판정: approve 가능
