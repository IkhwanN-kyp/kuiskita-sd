begin;

alter table public.scores
  drop constraint if exists scores_grade_check,
  add constraint scores_grade_check check (grade in ('TK A','TK B','1','2','3','4','5','6'));

commit;
