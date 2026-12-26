namespace PlateUpStaff
{
    public enum StaffRole
    {
        Waiter,
        Dishwasher,
        Cook
    }

    public sealed class StaffAssignment
    {
        public string Name { get; set; }
        public StaffRole Role { get; set; }
        public bool Enabled { get; set; }

        public StaffAssignment(string name, StaffRole role)
        {
            Name = name;
            Role = role;
            Enabled = true;
        }
    }
}
