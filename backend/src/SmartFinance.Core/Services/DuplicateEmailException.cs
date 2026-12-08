namespace SmartFinance.Core.Services;

public sealed class DuplicateEmailException : Exception
{
    public DuplicateEmailException(string message)
        : base(message)
    {
    }
}
