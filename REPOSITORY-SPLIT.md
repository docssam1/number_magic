# 수의 마법 저장소 분리 및 주소 전환 기록

- 원본 저장소: `docssam1/lete-on`
- 기준 원본: `main` / `b545b9e5c167a4536c0e3c66d133d34c4a6914e2`
- 새 코드 저장소: `docssam1/number_magic`
- 새 사이트 주소: `https://docssam1.github.io/number_magic/`
- 이전 주소: `https://lete-on.gfieldacademy.net/number_magic/`

## 보존 범위

`number_magic/` 전체 파일과 원본 브랜치 중 해당 경로가 있던 1,522개 브랜치의 변경 이력을 분리 저장한다. 원본 각 브랜치의 현재 `number_magic` 트리를 새 저장소의 같은 이름 브랜치 끝에 정확히 복원해, 경로 필터 과정에서 병합 뒤 빠질 수 있는 파일도 보존한다. 원본 저장소의 다른 프로젝트 파일과 브랜치 이름은 상위 저장소에서 유지한다.

완전한 미러 백업은 `/Volumes/외장/GFIELD/lete-on-migration-backup.git`에 있으며, 무결성 검사(`git fsck --full --no-reflogs`)를 통과했다. 이 백업은 전환 검증이 끝날 때까지 보존한다.

## 주소와 배포

새 Pages 사이트는 프로젝트 저장소 이름을 기존 경로와 맞춘 `number_magic`으로 사용한다. 따라서 앱이 쓰는 `/number_magic/` 경로와 인쇄 QR 경로를 유지할 수 있다. 새 주소에서 로그인·문자·인쇄를 확인하기 전에는 이전 주소를 끊지 않는다.

이전 `lete-on` Pages 배포는 `number_magic` 서브모듈을 같은 경로에 포함하고, 전 페이지에 닫을 수 있는 새 주소 안내 배너를 넣는다. QR·문자 링크는 새 주소로 안내한다. Supabase Auth의 redirect allowlist와 `weekly-notify` 주소는 전환 검증 과정에서 확인한다.

## 용량 확인

2026-12-08에 GitHub API가 보고한 `lete-on` 크기는 약 1.62 GiB였다. `number_magic`의 현재 파일 스냅샷은 약 188 MiB, 이력 객체는 약 327 MiB다. 분리 후 `lete-on`이 1 GiB 아래로 내려가지는 않는다. 다른 프로젝트 자료를 이 작업에 포함해 이동하지 않는다.
