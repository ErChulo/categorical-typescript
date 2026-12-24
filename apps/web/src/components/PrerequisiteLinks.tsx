import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { CAPSTONES, COURSE_MODULES } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';

/** The modules and capstones that something needs, each with its title and a link to its page. */
export function PrerequisiteLinks({ ids }: { ids: readonly string[] }) {
  const { lang, pick } = useI18n();
  return ids.map((id, index) => {
    const module = COURSE_MODULES.find((item) => item.id === id);
    const target = module ?? CAPSTONES.find((item) => item.id === id);
    return (
      <Fragment key={id}>
        {index > 0 && ', '}
        {target === undefined ? (
          id
        ) : (
          <Link to={`/${lang}/${module === undefined ? 'capstone' : 'chapter'}/${id}`}>
            {id} {pick(target.title)}
          </Link>
        )}
      </Fragment>
    );
  });
}

/** A translated sentence with the links in the place of its `{prerequisites}`. */
export function PrerequisiteText({
  text,
  ids,
}: {
  /** The sentence without a value, so that the place is still in it. */
  text: string;
  ids: readonly string[];
}) {
  const [before, after] = text.split('{prerequisites}');
  return (
    <>
      {before}
      <PrerequisiteLinks ids={ids} />
      {after}
    </>
  );
}
