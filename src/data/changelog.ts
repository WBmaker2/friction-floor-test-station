export type ChangelogEntry = {
  date: string
  text: string
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-08-22',
    text: '학습 흐름 개선: 예측 결과 피드백, 실제 관찰 기록 입력, 보고서 조합 검증을 추가했습니다.',
  },
  {
    date: '2026-08-22',
    text: '화면 개선: 화면 전환 포커스·스크롤, 건너뛰기 링크, 단계 버튼 강조와 실험대 시각 구조를 보강했습니다.',
  },
  {
    date: '2026-08-22',
    text: '품질 개선: ESLint·CI 린트, 반응형 스타일 분리, favicon, 실행·테스트 문서를 정리했습니다.',
  },
  {
    date: '2026-08-22',
    text: '시험 흐름 보강: 마지막 시험 애니메이션이 끝난 뒤에만 기록판으로 이동하도록 했습니다.',
  },
  {
    date: '2026-07-27',
    text: '최초 MVP 설계: 표면별 마찰과 이동 거리 비교',
  },
]
