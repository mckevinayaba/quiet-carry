CREATE OR REPLACE FUNCTION public.validate_film_publication() RETURNS trigger LANGUAGE plpgsql SET search_path TO public AS $function$
DECLARE maximum_seconds numeric;
BEGIN
 IF TG_OP='UPDATE' AND NEW.slug<>OLD.slug THEN RAISE EXCEPTION 'Permanent film URL cannot change'; END IF;
 maximum_seconds := CASE WHEN NEW.slug='when-the-one-who-always-has-words-has-none' THEN 432 ELSE 90 END;
 IF NEW.status='published' THEN
  IF length(trim(NEW.title))=0 OR length(trim(NEW.letter))=0
   OR NOT EXISTS(SELECT 1 FROM public.film_media WHERE id=NEW.video_id AND kind='video' AND verified AND duration>0 AND duration<=maximum_seconds AND width>0 AND height>0)
   OR NOT EXISTS(SELECT 1 FROM public.film_media WHERE id=NEW.poster_id AND kind='poster' AND verified)
  THEN RAISE EXCEPTION 'A complete letter, verified video within its approved duration and poster are required'; END IF;
 END IF;
 NEW.updated_at=now(); RETURN NEW;
END $function$;