ALTER TABLE public.films
  ADD COLUMN excerpt text NOT NULL DEFAULT '',
  ADD COLUMN description text NOT NULL DEFAULT '',
  ADD COLUMN category text NOT NULL DEFAULT '',
  ADD COLUMN written_on date;
ALTER TABLE public.films ALTER COLUMN downloads_enabled SET DEFAULT true;
CREATE INDEX IF NOT EXISTS films_publish_at_idx ON public.films (publish_at DESC, id);

CREATE TABLE public.film_editions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  film_id uuid NOT NULL REFERENCES public.films(id) ON DELETE CASCADE,
  media_id uuid NOT NULL REFERENCES public.film_media(id),
  kind text NOT NULL CHECK (kind IN ('vertical','chapter','image')),
  label text NOT NULL DEFAULT '',
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX film_editions_film_id_idx ON public.film_editions (film_id, position);
CREATE INDEX film_editions_media_id_idx ON public.film_editions (media_id);
GRANT ALL ON public.film_editions TO service_role;
ALTER TABLE public.film_editions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.validate_film_publication()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE maximum_seconds numeric;
BEGIN
 IF TG_OP='UPDATE' AND NEW.slug<>OLD.slug THEN RAISE EXCEPTION 'Permanent film URL cannot change'; END IF;
 maximum_seconds := CASE WHEN NEW.slug='when-the-one-who-always-has-words-has-none' THEN 432 ELSE 90 END;
 IF NEW.status='published' THEN
  IF length(trim(NEW.title))=0 OR length(trim(NEW.letter))=0
   OR (NEW.video_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.film_media WHERE id=NEW.video_id AND kind='video' AND verified AND duration>0 AND duration<=maximum_seconds AND width>0 AND height>0))
   OR NOT EXISTS(SELECT 1 FROM public.film_media WHERE id=NEW.poster_id AND kind='poster' AND verified)
  THEN RAISE EXCEPTION 'A complete letter, a verified cover and, where a film is attached, a verified video within its approved duration are required'; END IF;
 END IF;
 NEW.updated_at=now(); RETURN NEW;
END $function$;