-- 감정의 정도를 0–100에서 1–5로 바꿈. 이미 있는 기록은 읽을 때 바꾸므로 여기서는 기본값만 바꾼다
ALTER TABLE "MoodCheckIn" ALTER COLUMN "intensity" SET DEFAULT 3;
