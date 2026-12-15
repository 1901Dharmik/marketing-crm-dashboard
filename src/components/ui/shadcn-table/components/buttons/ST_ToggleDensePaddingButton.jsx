import { Subscribe } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

export const ST_ToggleDensePaddingButton = ({
  ...rest
}) => {
  const table = useSTContext();
  const {
    options: {
      icons: { DensityLargeIcon, DensityMediumIcon, DensitySmallIcon },
      localization,
    },
    setDensity,
  } = table;

  const handleToggleDensePadding = () => {
    const density = table.atoms.density.get();
    const nextDensity =
      density === 'comfortable'
        ? 'compact'
        : density === 'compact'
          ? 'spacious'
          : 'comfortable';
    setDensity(nextDensity);
  };

  return (
    <ST_Tooltip title={rest?.title ?? localization.toggleDensity}>
      <Button
        aria-label={localization.toggleDensity}
        onClick={handleToggleDensePadding}
        size="icon"
        type="button"
        variant="ghost"
        {...rest}
        title={undefined}
      >
        <Subscribe source={table.atoms.density}>
          {(density) =>
            density === 'compact' ? (
              <DensitySmallIcon />
            ) : density === 'comfortable' ? (
              <DensityMediumIcon />
            ) : (
              <DensityLargeIcon />
            )
          }
        </Subscribe>
      </Button>
    </ST_Tooltip>
  );
};
