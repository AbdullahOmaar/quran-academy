-- Restrict Hafs word references to the actual 114 surah range.
begin;

alter table quran_academy.mushaf_position_checkpoints
  drop constraint if exists mushaf_position_word_id_check,
  add constraint mushaf_position_word_id_check
    check (
      word_id is null
      or word_id ~ '^hafs:(?:[1-9]|[1-9][0-9]|10[0-9]|11[0-4]):[1-9][0-9]{0,2}:[1-9][0-9]{0,2}$'
    );

commit;
