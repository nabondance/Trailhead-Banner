/** The right column of the overview. On smaller screens its content joins the single column. */
export default function SideColumn({ children }) {
  return <div className='max-xl:contents xl:row-span-3 xl:flex xl:flex-col xl:gap-4'>{children}</div>;
}
